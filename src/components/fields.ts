import { type Child, type ElementProps } from "../dom.js";
import {
  Div,
  Input,
  Label,
  Option,
  Select,
  Small,
  Textarea,
} from "../elements.js";

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export interface FieldProps extends Omit<
  ElementProps<HTMLDivElement>,
  "children"
> {
  readonly control: FormControl;
  readonly label?: Child;
  readonly hint?: Child;
  readonly error?: Child;
  readonly labelProps?: ElementProps<HTMLLabelElement>;
}

let fieldId = 0;

function nextFieldId(): string {
  fieldId += 1;
  return `flub-field-${fieldId}`;
}

export function Field({
  control,
  label,
  hint,
  error,
  labelProps,
  ...props
}: FieldProps): HTMLDivElement {
  const id = control.id || nextFieldId();
  const hintId = hint === undefined ? undefined : `${id}-hint`;
  const errorId = error === undefined ? undefined : `${id}-error`;
  const describedBy = [
    control.getAttribute("aria-describedby"),
    hintId,
    errorId,
  ]
    .filter(Boolean)
    .join(" ");

  control.id = id;
  if (describedBy) control.setAttribute("aria-describedby", describedBy);
  if (error !== undefined && !control.hasAttribute("aria-invalid")) {
    control.setAttribute("aria-invalid", "true");
  }

  return Div({
    ...props,
    "data-flub-field": "",
    children: [
      label === undefined
        ? null
        : Label({
            ...labelProps,
            "data-flub-label": "",
            htmlFor: id,
            children: label,
          }),
      control,
      hint === undefined
        ? null
        : Small({
            id: hintId,
            "data-flub-hint": "",
            children: hint,
          }),
      error === undefined
        ? null
        : Small({
            id: errorId,
            "data-flub-error": "",
            children: error,
          }),
    ],
  });
}

interface FieldDecorations {
  readonly label?: Child;
  readonly hint?: Child;
  readonly error?: Child;
  readonly fieldProps?: Omit<
    FieldProps,
    "control" | "label" | "hint" | "error"
  >;
}

export interface TextInputProps
  extends ElementProps<HTMLInputElement>, FieldDecorations {}

function typedInput(
  type: string,
  { label, hint, error, fieldProps, ...props }: TextInputProps = {},
): Child {
  const control = Input({ ...props, type });
  if (label === undefined && hint === undefined && error === undefined) {
    return control;
  }
  return Field({ ...fieldProps, control, label, hint, error });
}

export const TextInput = (props: TextInputProps = {}): Child =>
  typedInput("text", props);
export const EmailInput = (props: TextInputProps = {}): Child =>
  typedInput("email", props);
export const PasswordInput = (props: TextInputProps = {}): Child =>
  typedInput("password", props);
export const SearchInput = (props: TextInputProps = {}): Child =>
  typedInput("search", props);
export const TelInput = (props: TextInputProps = {}): Child =>
  typedInput("tel", props);
export const UrlInput = (props: TextInputProps = {}): Child =>
  typedInput("url", props);
export const NumberInput = (props: TextInputProps = {}): Child =>
  typedInput("number", props);
export const DateInput = (props: TextInputProps = {}): Child =>
  typedInput("date", props);
export const TimeInput = (props: TextInputProps = {}): Child =>
  typedInput("time", props);
export const ColorInput = (props: TextInputProps = {}): Child =>
  typedInput("color", props);
export const RangeInput = (props: TextInputProps = {}): Child =>
  typedInput("range", props);
export const FileInput = (props: TextInputProps = {}): Child =>
  typedInput("file", props);

export interface TextareaInputProps
  extends ElementProps<HTMLTextAreaElement>, FieldDecorations {}

export function TextareaInput({
  label,
  hint,
  error,
  fieldProps,
  ...props
}: TextareaInputProps = {}): Child {
  const control = Textarea(props);
  if (label === undefined && hint === undefined && error === undefined) {
    return control;
  }
  return Field({ ...fieldProps, control, label, hint, error });
}

export interface SelectOption {
  readonly label: Child;
  readonly value: string;
  readonly disabled?: boolean;
}

export interface SelectInputProps
  extends ElementProps<HTMLSelectElement>, FieldDecorations {
  readonly items?: readonly SelectOption[];
}

export function SelectInput({
  label,
  hint,
  error,
  fieldProps,
  items,
  children,
  ...props
}: SelectInputProps = {}): Child {
  const control = Select({
    ...props,
    children: [
      items?.map((item) =>
        Option({
          value: item.value,
          disabled: item.disabled,
          children: item.label,
        }),
      ),
      children,
    ],
  });
  if (label === undefined && hint === undefined && error === undefined) {
    return control;
  }
  return Field({ ...fieldProps, control, label, hint, error });
}

export interface ChoiceProps extends ElementProps<HTMLInputElement> {
  readonly label: Child;
  readonly hint?: Child;
}

function choiceInput(
  type: "checkbox" | "radio",
  { label, hint, ...props }: ChoiceProps,
): HTMLDivElement {
  const id =
    typeof props.id === "string" && props.id ? props.id : nextFieldId();
  const hintId = hint === undefined ? undefined : `${id}-hint`;
  const control = Input({
    ...props,
    id,
    type,
    "aria-describedby": hintId,
  });
  return Div({
    "data-flub-choice": type,
    children: [
      control,
      Label({ htmlFor: id, children: label }),
      hint === undefined ? null : Small({ id: hintId, children: hint }),
    ],
  });
}

export const Checkbox = (props: ChoiceProps): HTMLDivElement =>
  choiceInput("checkbox", props);
export const Radio = (props: ChoiceProps): HTMLDivElement =>
  choiceInput("radio", props);

export function Switch(props: ChoiceProps): HTMLDivElement {
  const { label, hint, ...inputProps } = props;
  return choiceInput("checkbox", {
    ...inputProps,
    label,
    hint,
    role: "switch",
  });
}
