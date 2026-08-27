import { type Child, type ElementProps, type MaybeReactive } from "../dom.js";
import { A, Button, Form } from "../elements.js";

export interface ButtonProps extends ElementProps<HTMLButtonElement> {
  readonly children?: Child;
}

export function Btn({
  type = "button",
  ...props
}: ButtonProps = {}): HTMLButtonElement {
  return Button({ type, ...props });
}

export interface LinkProps extends ElementProps<HTMLAnchorElement> {
  readonly children?: Child;
  readonly href: MaybeReactive<string>;
}

export function Link(props: LinkProps): HTMLAnchorElement {
  return A(props);
}

export interface IconButtonProps extends ButtonProps {
  readonly label: MaybeReactive<string>;
}

export function IconButton({
  label,
  ...props
}: IconButtonProps): HTMLButtonElement {
  return Btn({ ...props, "aria-label": label });
}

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
