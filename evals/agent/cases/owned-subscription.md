---
id: owned-subscription
title: Clean up external subscriptions exactly once
verify:
  - npm run typecheck
  - npm run test:browser
assertions:
  - Opening the conditional panel creates one subscription.
  - Closing it disposes that subscription exactly once.
  - Disposing the root also cleans up an open panel exactly once.
---

Build a conditionally visible panel that subscribes to a supplied external
event source while mounted. The subscription returns an unsubscribe callback.
Add browser tests for repeated opening and closing and for final root disposal;
there must never be duplicate or leaked subscriptions.
