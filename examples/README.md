# Examples

- `core`: signals and reactive text without subtree replacement
- `todo`: forms, keyed list reconciliation, and fallback content
- `SnapShot`: asynchronous effects, cancellation, conditional regions, and a keyed image grid
- `guide`: the statically rendered TypeScript documentation and enhancement app

The small JavaScript examples import local source modules. The guide imports the
package entry points, renders through `@flub/static`, and enhances its static DOM.
Start the Vite development server:

```bash
npm run dev
```

Open `/examples/guide/` for the full interactive flub field guide. Its document
content works without JavaScript; controls and heavier examples are progressively
activated in the browser. The individual example URLs remain available from the
guide.
