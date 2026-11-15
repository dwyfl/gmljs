// XML backend for browsers: the built-in DOMParser and XMLSerializer.
// Used by the browser build in place of xml-backend.ts (see vite.config.ts).
import type { XmlDocument, XmlNode } from "./xml.ts";
import { invalidXmlError } from "./xml-error.ts";

// The library is compiled without DOM types, so describe the parts used here.
type NativeElement = { namespaceURI: string | null; textContent: string | null };
type NativeDocument = {
  getElementsByTagNameNS(namespace: string | null, name: string): ArrayLike<NativeElement>;
};
type NativeDOM = {
  DOMParser: new () => { parseFromString(source: string, type: string): NativeDocument };
  XMLSerializer: new () => { serializeToString(node: unknown): string };
};

const dom = () => {
  const { DOMParser, XMLSerializer } = globalThis as unknown as Partial<NativeDOM>;
  if (!DOMParser || !XMLSerializer) {
    throw new Error("gmljs: this build needs a browser with DOMParser and XMLSerializer.");
  }
  return { DOMParser, XMLSerializer };
};

// Browsers report errors by inserting a <parsererror> element, whose namespace
// differs between engines. Find it by parsing something invalid.
let parserErrorNamespace: string | null | undefined;
const getParserErrorNamespace = (parser: InstanceType<NativeDOM["DOMParser"]>) => {
  if (parserErrorNamespace === undefined) {
    const invalid = parser.parseFromString("<", "application/xml");
    parserErrorNamespace =
      invalid.getElementsByTagNameNS("*", "parsererror")[0]?.namespaceURI ?? null;
  }
  return parserErrorNamespace;
};

/**
 * Pulls the description and position out of a <parsererror>'s text, which each engine
 * formats its own way. Unknown formats fall back to the whole text.
 */
export const describeParserError = (
  text: string,
): { message: string; line?: number; column?: number } => {
  // Chrome and Safari (libxml2) wrap the message in headings meant for a rendered page:
  // "This page contains the following errors:error on line 1 at column 1: Start tag expected,
  // '<' not found\nBelow is a rendering of the page up to the first error."
  const libxml = /(?:error|warning) on line (\d+) at column (\d+): ([^\n]+)/.exec(text);
  if (libxml) {
    return { message: libxml[3]!, line: Number(libxml[1]), column: Number(libxml[2]) };
  }
  // Firefox: "XML Parsing Error: syntax error\nLocation: about:blank\nLine Number 1, Column 1:"
  // followed by the source line and a caret.
  const firefox = /XML Parsing Error: ([^\n]+)[\s\S]*?Line Number (\d+), Column (\d+)/.exec(text);
  if (firefox) {
    return { message: firefox[1]!, line: Number(firefox[2]), column: Number(firefox[3]) };
  }
  // jsdom (saxes): "1:3: text data outside of root node."
  const saxes = /^\s*(\d+):(\d+): ([^\n]+)/.exec(text);
  if (saxes) {
    return { message: saxes[3]!, line: Number(saxes[1]), column: Number(saxes[2]) };
  }
  return { message: text.replace(/\s+/g, " ").trim() || "Unknown XML error" };
};

/** Parses well-formed XML; throws a GMLParseError describing the first problem otherwise. */
export const parseXmlDocument = (str: string): XmlDocument => {
  const parser = new (dom().DOMParser)();
  const doc = parser.parseFromString(str, "application/xml");
  const error = doc.getElementsByTagNameNS(getParserErrorNamespace(parser), "parsererror")[0];
  if (error) {
    const { message, ...position } = describeParserError(error.textContent ?? "");
    throw invalidXmlError(message, position);
  }
  return doc as unknown as XmlDocument;
};

export const serializeXmlNode = (node: XmlNode): string =>
  new (dom().XMLSerializer)().serializeToString(node);
