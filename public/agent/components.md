<!-- Generated from docs/agent by npm run agent:docs. Do not edit directly. -->

# Elements and components

Use the lowest-level primitive that expresses the job. Named element factories
are the default; the component library adds small accessible patterns without
styles or application policy.

## Native elements

`flub.js/elements` exports a typed factory for each HTML tag: `Div`, `Button`,
`Input`, `Label`, `Article`, and so on. Each accepts native properties plus
`children`, `text`, `class`, `style`, and `ref`.

```ts
import { Button, Svg } from "flub.js/elements";

const save = Button({ type: "button", text: "Save", onClick: submit });
const icon = Svg("svg", {
  viewBox: "0 0 16 16",
  children: Svg("path", { d: "M2 8h12" }),
});
```

Use `element(tag, props)` for a dynamic tag or custom element. Use
`createElementFactory(tag)` to create a named project factory; generic wrappers
are unnecessary because its return type preserves the tag's native prop type.

## Component catalog

Import optional primitives from `flub.js/components`:

- Layout: `Box`, `Flex`, `Row`, `Column`, `Grid`, `Cluster`, `Center`,
  `Container`, `Spacer`, `AspectRatio`.
- Typography: `Text`, `Heading`, `VisuallyHidden`, `Separator`, `CodeBlock`.
- Forms: `Btn`, `Link`, `IconButton`, `ManagedForm`.
- Fields: `Field`, typed input variants, `TextareaInput`, `SelectInput`,
  `Checkbox`, `Radio`, `Switch`.
- Collections: `List`, `OrderedList`, `DescriptionList`, `Breadcrumbs`.
- Disclosure: `Disclosure`, `Alert`, `Status`, `ModalDialog`.

These functions return native DOM and forward remaining element props. Style
them with classes, CSS variables, or the native `style` prop. Read their
TypeScript interfaces in `src/components/` for the exact contract installed in
the project.

```ts
import { Column, TextInput } from "flub.js/components";

const form = Column({
  gap: "0.75rem",
  children: TextInput({
    label: "Email",
    hint: "Used for account notices.",
    name: "email",
    required: true,
  }),
});
```

Do not add a library component for a single local composition. Promote a
component when its semantics, accessibility behavior, and API recur.
