import { GMLParseError } from "../errors.ts";

/** Builds the error for input that isn't well-formed XML, the same way for every XML backend. */
export const invalidXmlError = (
  description: string,
  position: { line?: number | undefined; column?: number | undefined } = {},
  cause?: unknown,
) => {
  // Parsers disagree on whether to end with a period; drop it so messages read alike.
  const reason = `Invalid XML: ${description.trim().replace(/\.$/, "")}`;
  const line = position.line !== undefined && position.line >= 1 ? position.line : undefined;
  const column = line !== undefined && position.column !== undefined ? position.column : undefined;
  return new GMLParseError(reason, { line, column, cause });
};
