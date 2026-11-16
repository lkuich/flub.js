# flub coding-agent evaluations

These cases measure whether an agent can discover flub's local context and use
its actual model instead of producing plausible React-shaped code.

Each case is a standalone prompt with machine-readable acceptance criteria in
frontmatter. `npm run eval:agents` validates the corpus. An agent runner should:

1. create a clean TypeScript/Vite application with `flub.js` installed;
2. place that case's `prompt` in the application root;
3. let the agent edit without giving it hidden framework guidance;
4. run the case's `verify` commands; and
5. score every listed `assertion` as pass or fail.

The five cases cover the failures most likely to expose a false mental model:
reactive values, keyed identity, owned cleanup, async cancellation, and static
enhancement. Keep prompts solution-neutral. New runtime behavior should add or
tighten a case when an ordinary typecheck would not catch misuse.
