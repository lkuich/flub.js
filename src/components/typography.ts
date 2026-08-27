import {
  element,
  type Child,
  type ElementProps,
  type StyleValue,
} from "../dom.js";
import { Code, Div, H, Pre, Span } from "../elements.js";

export type TextTag =
  | "span"
  | "p"
  | "small"
  | "strong"
  | "em"
  | "code"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6";

export interface TextProps extends ElementProps<HTMLElement> {
  readonly as?: TextTag;
  readonly children?: Child;
}

export function Text({ as = "p", ...props }: TextProps = {}): HTMLElement {
  return element(as, props);
}

export interface HeadingProps extends ElementProps<HTMLHeadingElement> {
  readonly level?: 1 | 2 | 3 | 4 | 5 | 6;
  readonly children?: Child;
}

export function Heading({
  level = 2,
  ...props
}: HeadingProps = {}): HTMLHeadingElement {
  return H({ ...props, h: level });
}

type StyleObject = Exclude<StyleValue, string | null | undefined>;

export interface VisuallyHiddenProps extends ElementProps<HTMLSpanElement> {
  readonly style?: StyleObject;
}

/** Hides content visually while keeping it available to assistive technology. */
export function VisuallyHidden({
  style,
  ...props
}: VisuallyHiddenProps = {}): HTMLSpanElement {
  return Span({
    ...props,
    style: {
      position: "absolute",
      width: 1,
      height: 1,
      padding: 0,
      margin: -1,
      overflow: "hidden",
      clip: "rect(0, 0, 0, 0)",
      whiteSpace: "nowrap",
      border: 0,
      ...style,
    },
  });
}

export interface SeparatorProps extends ElementProps<HTMLDivElement> {
  readonly orientation?: "horizontal" | "vertical";
}

export function Separator({
  orientation = "horizontal",
  ...props
}: SeparatorProps = {}): HTMLElement {
  return Div({
    ...props,
    role: "separator",
    "aria-orientation": orientation,
  });
}

export interface CodeBlockProps extends Omit<
  ElementProps<HTMLPreElement>,
  "children"
> {
  readonly code: Child;
  readonly language?: string;
  readonly codeProps?: ElementProps<HTMLElement>;
}

export function CodeBlock({
  code,
  language,
  codeProps,
  ...props
}: CodeBlockProps): HTMLPreElement {
  const languageClass = language ? `language-${language}` : undefined;
  return Pre({
    ...props,
    children: Code({
      ...codeProps,
      class: codeProps?.class ?? languageClass,
      children: code,
    }),
  });
}
