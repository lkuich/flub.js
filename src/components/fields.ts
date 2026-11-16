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

/** Label, hint, error, and native wrapper props for one form control. */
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

/** Associates a control with accessible label, hint, and error content. */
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

/** Native input props with optional field decorations. */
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

/** Creates a text input, wrapped in `Field` when decorations are supplied. */
export const TextInput = (props: TextInputProps = {}): Child =>
  typedInput("text", props);
/** Creates an email input with optional field decorations. */
export const EmailInput = (props: TextInputProps = {}): Child =>
  typedInput("email", props);
/** Creates a password input with optional field decorations. */
export const PasswordInput = (props: TextInputProps = {}): Child =>
  typedInput("password", props);
/** Creates a search input with optional field decorations. */
export const SearchInput = (props: TextInputProps = {}): Child =>
  typedInput("search", props);
/** Creates a telephone input with optional field decorations. */
export const TelInput = (props: TextInputProps = {}): Child =>
  typedInput("tel", props);
/** Creates a URL input with optional field decorations. */
export const UrlInput = (props: TextInputProps = {}): Child =>
  typedInput("url", props);
/** Creates a number input with optional field decorations. */
export const NumberInput = (props: TextInputProps = {}): Child =>
  typedInput("number", props);
/** Creates a date input with optional field decorations. */
export const DateInput = (props: TextInputProps = {}): Child =>
  typedInput("date", props);
/** Creates a time input with optional field decorations. */
export const TimeInput = (props: TextInputProps = {}): Child =>
  typedInput("time", props);
/** Creates a color input with optional field decorations. */
export const ColorInput = (props: TextInputProps = {}): Child =>
  typedInput("color", props);
/** Creates a range input with optional field decorations. */
export const RangeInput = (props: TextInputProps = {}): Child =>
  typedInput("range", props);
/** Creates a file input with optional field decorations. */
export const FileInput = (props: TextInputProps = {}): Child =>
  typedInput("file", props);

/** Native textarea props with optional field decorations. */
export interface TextareaInputProps
  extends ElementProps<HTMLTextAreaElement>, FieldDecorations {}

/** Creates a textarea, wrapped in `Field` when decorations are supplied. */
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

/** One declarative native option for `SelectInput`. */
export interface SelectOption {
  readonly label: Child;
  readonly value: string;
  readonly disabled?: boolean;
}

/** Native select props, optional items, and optional field decorations. */
export interface SelectInputProps
  extends ElementProps<HTMLSelectElement>, FieldDecorations {
  readonly items?: readonly SelectOption[];
}

/** Creates a select, wrapped in `Field` when decorations are supplied. */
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

/** Native choice input props with required accessible label content. */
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

/** Creates a labelled checkbox and optional hint. */
export const Checkbox = (props: ChoiceProps): HTMLDivElement =>
  choiceInput("checkbox", props);
/** Creates a labelled radio input and optional hint. */
export const Radio = (props: ChoiceProps): HTMLDivElement =>
  choiceInput("radio", props);

/** Creates a checkbox with switch semantics. */
export function Switch(props: ChoiceProps): HTMLDivElement {
  const { label, hint, ...inputProps } = props;
  return choiceInput("checkbox", {
    ...inputProps,
    label,
    hint,
    role: "switch",
  });
}
