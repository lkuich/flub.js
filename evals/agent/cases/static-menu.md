---
id: static-menu
title: Statically render and progressively enhance a menu
verify:
  - npm run typecheck
  - npm run build
  - npm run test:static-output
assertions:
  - The built HTML contains the menu content before client JavaScript runs.
  - Enhancement reuses the existing menu nodes instead of remounting them.
  - Disposing enhancement removes its event listener.
  - The ordinary client-rendered application path remains unchanged.
---

Opt one page into `@flub/static` and render an accessible menu in its initial
HTML. Add a small browser entry that enhances the existing menu with open/close
behavior. Test static output, node preservation, and cleanup. Do not convert
unrelated client-rendered pages to static rendering.
