import { For, type ForOptions } from "./control-flow.js";
import {
  element,
  type Child,
  type ElementProps,
  type MaybeReactive,
  type StyleValue,
} from "./dom.js";
import {
  A,
  Button,
  Div,
  Form,
  Input,
  Label,
  Li,
  Span,
  Ul,
} from "./elements.js";
import type { Accessor } from "./reactive.js";

export interface BoxProps extends ElementProps<HTMLDivElement> {
  readonly children?: Child;
}

export function Box(props: BoxProps = {}): HTMLDivElement {
  return Div(props);
}

export interface FlexProps extends BoxProps {
  readonly gap?: MaybeReactive<string | number | null | undefined>;
  readonly direction?: MaybeReactive<
    "row" | "row-reverse" | "column" | "column-reverse"
  >;
  readonly justify?: MaybeReactive<string | null | undefined>;
  readonly align?: MaybeReactive<string | null | undefined>;
  readonly style?: Exclude<StyleValue, string | null | undefined>;
}

function layoutStyle(
  style: Exclude<StyleValue, string | null | undefined> | undefined,
  layout: Exclude<StyleValue, string | null | undefined>,
): Exclude<StyleValue, string | null | undefined> {
  return { ...layout, ...style };
}

export function Flex({
  children,
  gap,
  direction = "row",
  justify,
  align,
  style,
  ...props
}: FlexProps): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: layoutStyle(style, {
      display: "flex",
      gap,
      flexDirection: direction,
      justifyContent: justify,
      alignItems: align,
    }),
  });
}

export function Row(props: Omit<FlexProps, "direction">): HTMLDivElement {
  return Flex({ ...props, direction: "row" });
}

export function Column(props: Omit<FlexProps, "direction">): HTMLDivElement {
  return Flex({ ...props, direction: "column" });
}

export interface TextProps extends ElementProps<HTMLElement> {
  readonly as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  readonly children?: Child;
}

export function Text({ as = "p", ...props }: TextProps): HTMLElement {
  return element(
    as,
    props as ElementProps<HTMLElementTagNameMap[typeof as]>,
  ) as HTMLElement;
}

export interface ButtonProps extends ElementProps<HTMLButtonElement> {
  readonly children?: Child;
}

export function Btn({
  type = "button",
  ...props
}: ButtonProps): HTMLButtonElement {
  return Button({ type, ...props });
}

export interface LinkProps extends ElementProps<HTMLAnchorElement> {
  readonly children?: Child;
  readonly href: MaybeReactive<string>;
}

export function Link(props: LinkProps): HTMLAnchorElement {
  return A(props);
}

export interface TextInputProps extends ElementProps<HTMLInputElement> {
  readonly label?: Child;
}

function typedInput(
  type: "text" | "email" | "number",
  { label, ...props }: TextInputProps,
): Child {
  const input = Input({ type, ...props });
  if (label === undefined) return input;
  return Label({ children: [Span({ children: label }), input] });
}

export const TextInput = (props: TextInputProps): Child =>
  typedInput("text", props);
export const EmailInput = (props: TextInputProps): Child =>
  typedInput("email", props);
export const NumberInput = (props: TextInputProps): Child =>
  typedInput("number", props);

export type FormValue = FormDataEntryValue | FormDataEntryValue[];
export type FormValues = Record<string, FormValue>;

export interface ManagedFormProps extends Omit<
  ElementProps<HTMLFormElement>,
  "onSubmit"
> {
  readonly fields?: Child;
  readonly children?: Child;
  readonly onSubmit: (
    event: SubmitEvent,
    values: FormValues,
    data: FormData,
  ) => void;
}

function formValues(data: FormData): FormValues {
  const values: FormValues = Object.create(null) as FormValues;
  for (const [name, value] of data.entries()) {
    const existing = values[name];
    if (existing === undefined) values[name] = value;
    else if (Array.isArray(existing)) existing.push(value);
    else values[name] = [existing, value];
  }
  return values;
}

export function ManagedForm({
  fields,
  children,
  onSubmit,
  ...props
}: ManagedFormProps): HTMLFormElement {
  return Form({
    ...props,
    children: [fields, children],
    onSubmit: (event: SubmitEvent) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget as HTMLFormElement);
      onSubmit(event, formValues(data), data);
    },
  });
}

export interface ListProps<T, K> extends Omit<
  ElementProps<HTMLUListElement>,
  "children"
> {
  readonly items: () => Iterable<T>;
  readonly render?: (item: Accessor<T>, index: Accessor<number>) => Child;
  readonly key?: ForOptions<T, K>["key"];
  readonly fallback?: () => Child;
}

export function List<T, K = T>({
  items,
  render,
  key,
  fallback,
  ...props
}: ListProps<T, K>): HTMLUListElement {
  const options: ForOptions<T, K> = {};
  if (key) Object.assign(options, { key });
  if (fallback)
    Object.assign(options, { fallback: () => Li({ children: fallback() }) });

  return Ul({
    ...props,
    children: For(
      items,
      (item, index) =>
        Li({ children: render ? render(item, index) : () => String(item()) }),
      options,
    ),
  });
}
