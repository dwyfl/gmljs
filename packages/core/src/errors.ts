/**
 * Thrown when a GML (or XML) document can't be parsed.
 *
 * `path` points at the offending element, e.g.
 * `["gml[0]", "tag[0]", "drawing[0]", "stroke[0]", "pt[3]", "x[0]"]`.
 * For input that isn't well-formed XML, `line` and `column` (both 1-based) give the position
 * of the problem in the source text instead, when the XML parser reports one.
 */
export class GMLParseError extends Error {
  /** The error message without the location suffix. */
  readonly reason: string;
  readonly path: readonly string[];
  readonly line: number | undefined;
  readonly column: number | undefined;

  constructor(
    reason: string,
    options: {
      path?: readonly string[];
      line?: number | undefined;
      column?: number | undefined;
      cause?: unknown;
    } = {},
  ) {
    const { path = [], line, column, cause } = options;
    super(
      `${reason}${formatLocation(path, line, column)}`,
      cause === undefined ? undefined : { cause },
    );
    this.name = "GMLParseError";
    this.reason = reason;
    this.path = path;
    this.line = line;
    this.column = column;
  }
}

const formatLocation = (path: readonly string[], line?: number, column?: number): string => {
  if (path.length) {
    return ` (at ${path.join("/")})`;
  }
  if (line === undefined) {
    return "";
  }
  return column === undefined ? ` (line ${line})` : ` (line ${line}, column ${column})`;
};
