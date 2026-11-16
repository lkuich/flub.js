---
id: reactive-counter
title: Preserve input state while updating reactive text
verify:
  - npm run typecheck
  - npm run test:browser
assertions:
  - The displayed count updates after clicks without reconstructing the form.
  - Text typed into the adjacent uncontrolled input survives count updates.
  - The root mount is disposed during test cleanup.
---

Build a flub counter containing decrement and increment buttons, a displayed
count, and an uncontrolled text input. Add a browser test proving that count
updates do not replace the input or lose typed text. Use the project's installed
flub documentation and source as needed.
