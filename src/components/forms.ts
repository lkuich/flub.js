import { type Child, type ElementProps, type MaybeReactive } from "../dom.js";
import { A, Button, Form } from "../elements.js";

/** Native button props with flub child content. */
export interface ButtonProps extends ElementProps<HTMLButtonElement> {
  readonly children?: Child;
}

/** Creates a native button that defaults to `type="button"`. */
export function Btn({
  type = "button",
  ...props
}: ButtonProps = {}): HTMLButtonElement {
  return Button({ type, ...props });
}

/** Native anchor props with a required, optionally reactive href. */
export interface LinkProps extends ElementProps<HTMLAnchorElement> {
  readonly children?: Child;
  readonly href: MaybeReactive<string>;
}

/** Creates a native link with a required destination. */
export function Link(props: LinkProps): HTMLAnchorElement {
  return A(props);
}

/** Button props requiring an accessible label for icon-only content. */
export interface IconButtonProps extends ButtonProps {
  readonly label: MaybeReactive<string>;
}

/** Creates a button whose accessible name comes from `label`. */
export function IconButton({
  label,
  ...props
}: IconButtonProps): HTMLButtonElement {
  return Btn({ ...props, "aria-label": label });
}

/** One named submitted value, preserving repeated field names. */
export type FormValue = FormDataEntryValue | FormDataEntryValue[];
export type FormValues = Record<string, FormValue>;

/** Props for a form that parses native FormData on submission. */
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

/** Prevents navigation and supplies both object and native FormData values. */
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
