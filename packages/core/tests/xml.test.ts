import { describe, it, expect, vi } from "vite-plus/test";
import { GMLParseError } from "../src/errors.ts";
import {
  escapeXmlAttribute,
  escapeXmlText,
  formatXmlTagStart,
  formatXmlTagEnd,
  parseXml,
} from "../src/util/xml.ts";

describe("formatXmlTagStart()", () => {
  it("should create xml tags without attributes", () => {
    expect(formatXmlTagStart("test")).toBe("<test>");
  });
  it("should create xml tags with one attibute", () => {
    expect(formatXmlTagStart("test", { keke: "lele" })).toBe(`<test keke="lele">`);
  });
  it("escapes attribute values", () => {
    expect(formatXmlTagStart("test", { a: `1 "&" <2>` })).toBe(
      `<test a="1 &quot;&amp;&quot; &lt;2&gt;">`,
    );
  });
  it("should create xml tags with several attibutes", () => {
    expect(formatXmlTagStart("test", { keke: "lele", asdf: "qwer" })).toBe(
      `<test keke="lele" asdf="qwer">`,
    );
  });
});

describe("formatXmlTagEnd()", () => {
  it("should create xml end tags", () => {
    expect(formatXmlTagEnd("test")).toBe("</test>");
  });
});

describe("parseXml()", () => {
  it("parses XML with whitespace and empty nodes", () => {
    const doc = parseXml("\n<root>\n  <child />\n</root>\n");
    expect(doc.documentElement?.tagName).toBe("root");
    expect(doc.getElementsByTagName("child").length).toBe(1);
  });

  it.each([
    ["<root><child></root>", "mismatched tags"],
    ["", "empty input"],
    ["<root x=1/>", "unquoted attribute"],
    ["<root>&nbsp;</root>", "unknown entity"],
    ["text<root/>", "text outside the root"],
  ])("throws GMLParseError for %j (%s), like browsers", (xml) => {
    expect(() => parseXml(xml)).toThrow(GMLParseError);
  });

  it.each([
    ['<!DOCTYPE root [<!ENTITY a "EXPANDED">]><root>&a;</root>', "internal entity"],
    [
      '\uFEFF<?xml version="1.0"?>\n<!-- c --><!DOCTYPE root SYSTEM "x.dtd"><root/>',
      "external DTD",
    ],
    ["<!DOCTYPE root><root/>", "empty DOCTYPE"],
  ])("rejects DOCTYPE declarations: %j (%s)", (xml) => {
    expect(() => parseXml(xml)).toThrow("DOCTYPE declarations are not supported");
  });

  it("allows DOCTYPE-like text inside the document", () => {
    expect(parseXml("<root><!-- <!DOCTYPE x> --></root>").documentElement?.tagName).toBe("root");
  });

  it("describes the problem in the message", () => {
    expect(() => parseXml("<root x=1/>")).toThrow(/^Invalid XML: attribute "1" missed quot/);
  });

  it("reports the line and column of the problem", () => {
    const error = catchError(() => parseXml("<root>\n  <child>\n</root>"));
    expect(error.reason).toBe('Invalid XML: Opening and ending tag mismatch: "child" != "root"');
    expect([error.line, error.column]).toStrictEqual([2, 10]);
    expect(error.message).toBe(`${error.reason} (line 2, column 10)`);
  });

  it.each(["", "  \n", '\uFEFF<?xml version="1.0"?>\n<!-- c -->\n'])(
    "reports %j as an empty document",
    (xml) => {
      const error = catchError(() => parseXml(xml));
      expect(error.message).toBe("Invalid XML: the document is empty");
      expect(error.line).toBeUndefined();
    },
  );

  it("does not log parser errors to the console", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      expect(() => parseXml("<root><child></root>")).toThrow();
      parseXml("<root>a & b</root>");
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      warn.mockRestore();
    }
  });
});

describe("escapeXml*()", () => {
  it("escapes text content", () => {
    expect(escapeXmlText(`a & <b> "c"`)).toBe(`a &amp; &lt;b&gt; "c"`);
  });
  it("escapes attribute values", () => {
    expect(escapeXmlAttribute(`a & <b> "c"`)).toBe(`a &amp; &lt;b&gt; &quot;c&quot;`);
  });
});

const catchError = (fn: () => unknown): GMLParseError => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(GMLParseError);
    return error as GMLParseError;
  }
  throw new Error("Expected an error");
};
