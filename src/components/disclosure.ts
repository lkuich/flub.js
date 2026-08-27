import { type Child, type ElementProps } from "../dom.js";
import { Details, Dialog, Div, Summary } from "../elements.js";
import { onMount } from "../owner.js";
import { effect, type Accessor } from "../reactive.js";

export interface DisclosureProps extends Omit<
  ElementProps<HTMLDetailsElement>,
  "children"
> {
  readonly summary: Child;
  readonly children?: Child;
  readonly summaryProps?: ElementProps<HTMLElement>;
}

export function Disclosure({
  summary,
  children,
  summaryProps,
  ...props
}: DisclosureProps): HTMLDetailsElement {
  return Details({
    ...props,
    children: [Summary({ ...summaryProps, children: summary }), children],
  });
}

export interface AlertProps extends ElementProps<HTMLDivElement> {
  readonly children?: Child;
}

export function Alert(props: AlertProps = {}): HTMLDivElement {
  return Div({ role: "alert", ...props });
}

export function Status(props: AlertProps = {}): HTMLDivElement {
  return Div({ role: "status", "aria-live": "polite", ...props });
}

export interface ModalDialogProps extends Omit<
  ElementProps<HTMLDialogElement>,
  "children" | "open" | "onCancel" | "onClose"
> {
  readonly open: Accessor<boolean>;
  readonly onDismiss: () => void;
  readonly children?: Child;
  readonly modal?: boolean;
}

/** A controlled native dialog synchronized with a reactive accessor. */
export function ModalDialog({
  open,
  onDismiss,
  children,
  modal = true,
  ...props
}: ModalDialogProps): HTMLDialogElement {
  let disposing = false;
  const dialog = Dialog({
    ...props,
    children,
    onCancel: (event) => {
      event.preventDefault();
      onDismiss();
    },
    onClose: () => {
      if (!disposing && open()) onDismiss();
    },
  });

  onMount(() => {
    const stop = effect(() => {
      const shouldOpen = open();
      if (shouldOpen && !dialog.open) {
        if (modal) dialog.showModal();
        else dialog.show();
      } else if (!shouldOpen && dialog.open) {
        dialog.close();
      }
    });

    return () => {
      disposing = true;
      stop();
      if (dialog.open) dialog.close();
    };
  });

  return dialog;
}
