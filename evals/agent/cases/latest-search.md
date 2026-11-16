---
id: latest-search
title: Ignore stale asynchronous search responses
verify:
  - npm run typecheck
  - npm run test:browser
assertions:
  - Changing the query starts a request with an AbortSignal.
  - A superseded request is aborted.
  - A late stale response cannot replace the newest result.
  - Loading and failure states are visible.
---

Build a flub typeahead whose asynchronous search function is supplied as a
prop. Render loading, error, empty, and result states. Add deterministic browser
tests with deferred promises proving cancellation and latest-result wins.
