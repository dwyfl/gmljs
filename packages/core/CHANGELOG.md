# @gmljs/core

## 1.0.0-beta.2

### Patch Changes

- 03366c2: Make errors for malformed XML readable and consistent across environments: browser builds no longer include the browser's page-rendering boilerplate ("This page contains the following errors: … Below is a rendering of the page up to the first error."), empty input reports "the document is empty", and `GMLParseError` gains `line` and `column` (shown in the message as `(line 1, column 1)`) when the parser reports a position.

## 1.0.0-beta.1

### Patch Changes

- 6b0013e: Add `GMLEnvironment.rotate(degrees)`, which rotates a document's `<up>` vector clockwise (swapping `<screenBounds>` width/height for 90°/270°), and a `gmljs --rotate <degrees>` CLI option built on it, for documents that render in the wrong orientation.
- b10781a: Add `GMLEnvironment.setScreenBounds()`, `setOffset()`, `setRotation()`, `setOrigin()`, and `setRealScale()`, plus `getOrigin()`/`getRealScale()` getters, so these fields can be read and written without hand-editing XML.
- 787641e: Add `brush` and `client` options to `GML.fromPoints`, so generated documents can declare a stroke width/color (attached to the first stroke) and override the client name/version without hand-building XML.
