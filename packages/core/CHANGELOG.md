# @gmljs/core

## 1.0.0-beta.1

### Patch Changes

- 6b0013e: Add `GMLEnvironment.rotate(degrees)`, which rotates a document's `<up>` vector clockwise (swapping `<screenBounds>` width/height for 90°/270°), and a `gmljs --rotate <degrees>` CLI option built on it, for documents that render in the wrong orientation.
- b10781a: Add `GMLEnvironment.setScreenBounds()`, `setOffset()`, `setRotation()`, `setOrigin()`, and `setRealScale()`, plus `getOrigin()`/`getRealScale()` getters, so these fields can be read and written without hand-editing XML.
- 787641e: Add `brush` and `client` options to `GML.fromPoints`, so generated documents can declare a stroke width/color (attached to the first stroke) and override the client name/version without hand-building XML.
