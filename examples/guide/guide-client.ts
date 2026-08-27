import { enhance } from "flub.js";

import { enhanceDemos } from "./enhance-demos.js";
import { enhanceShell } from "./enhance-shell.js";

enhance(document, () => {
  enhanceShell();
  enhanceDemos();
});
