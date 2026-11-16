---
id: keyed-todos
title: Preserve keyed row identity across reordering
verify:
  - npm run typecheck
  - npm run test:browser
assertions:
  - Todos can be inserted, removed, and reversed.
  - Rows use stable todo IDs as keys.
  - A focused row keeps both node identity and focus after reordering.
---

Build a flub todo list with add, remove, and reverse actions. Each todo has a
stable ID. Add browser coverage proving that reversing the data moves existing
rows and preserves focus rather than rebuilding them.
