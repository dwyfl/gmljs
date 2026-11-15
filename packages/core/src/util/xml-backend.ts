// XML backend for Node and other runtimes without a DOM: @xmldom/xmldom.
// The browser build swaps this module for xml-backend.browser.ts (see vite.config.ts).
import { DOMParser, XMLSerializer } from "@xmldom/xmldom";
import type { XmlDocument, XmlNode } from "./xml.ts";
import { invalidXmlError } from "./xml-error.ts";

/** Parses well-formed XML; throws a GMLParseError describing the first problem otherwise. */
export const parseXmlDocument = (str: string): XmlDocument => {
  let firstProblem: { message: string; line?: number; column?: number } | undefined;
  // Treat warnings and errors as fatal, like browsers do. This also keeps
  // xmldom from logging them to the console.
  const parser = new DOMParser({
    onError: (level, message, context) => {
      // The locator is updated as parsing goes on, so copy the position now.
      const locator = (context as { locator?: { lineNumber?: number; columnNumber?: number } })
        .locator;
      firstProblem ??= {
        message: message.split("\n")[0] ?? message,
        line: locator?.lineNumber,
        column: locator?.columnNumber,
      };
      if (level !== "fatalError") {
        throw new Error(message);
      }
    },
  });
  try {
    return parser.parseFromString(str, "application/xml");
  } catch (error) {
    const { message = String(error), ...position } = firstProblem ?? {};
    throw invalidXmlError(message, position, error);
  }
};

export const serializeXmlNode = (node: XmlNode): string =>
  new XMLSerializer().serializeToString(node);
