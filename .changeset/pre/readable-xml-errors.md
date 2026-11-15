---
"@gmljs/core": patch
---

Make errors for malformed XML readable and consistent across environments: browser builds no longer include the browser's page-rendering boilerplate ("This page contains the following errors: … Below is a rendering of the page up to the first error."), empty input reports "the document is empty", and `GMLParseError` gains `line` and `column` (shown in the message as `(line 1, column 1)`) when the parser reports a position.
