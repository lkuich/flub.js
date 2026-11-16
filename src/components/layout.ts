import {
  type Child,
  type ElementProps,
  type MaybeReactive,
  type StyleValue,
} from "../dom.js";
import { Div } from "../elements.js";

type StyleObject = Exclude<StyleValue, string | null | undefined>;
type Space = MaybeReactive<string | number | null | undefined>;

function withLayout(
  style: StyleObject | undefined,
  layout: StyleObject,
): StyleObject {
  return { ...layout, ...style };
}

/** Props for the neutral native div layout primitive. */
export interface BoxProps extends ElementProps<HTMLDivElement> {
  readonly children?: Child;
}

/** Creates a neutral div while preserving native props. */
export function Box(props: BoxProps = {}): HTMLDivElement {
  return Div(props);
}

/** Declarative flexbox props merged with native div props. */
export interface FlexProps extends BoxProps {
  readonly gap?: Space;
  readonly rowGap?: Space;
  readonly columnGap?: Space;
  readonly direction?: MaybeReactive<
    "row" | "row-reverse" | "column" | "column-reverse"
  >;
  readonly wrap?: MaybeReactive<
    "nowrap" | "wrap" | "wrap-reverse" | null | undefined
  >;
  readonly justify?: MaybeReactive<string | null | undefined>;
  readonly align?: MaybeReactive<string | null | undefined>;
  readonly inline?: boolean;
  readonly style?: StyleObject;
}

/** Creates a flex or inline-flex container. */
export function Flex({
  children,
  gap,
  rowGap,
  columnGap,
  direction = "row",
  wrap,
  justify,
  align,
  inline = false,
  style,
  ...props
}: FlexProps = {}): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: withLayout(style, {
      display: inline ? "inline-flex" : "flex",
      gap,
      rowGap,
      columnGap,
      flexDirection: direction,
      flexWrap: wrap,
      justifyContent: justify,
      alignItems: align,
    }),
  });
}

/** Creates a horizontal flex container. */
export function Row(props: Omit<FlexProps, "direction"> = {}): HTMLDivElement {
  return Flex({ ...props, direction: "row" });
}

/** Creates a vertical flex container. */
export function Column(
  props: Omit<FlexProps, "direction"> = {},
): HTMLDivElement {
  return Flex({ ...props, direction: "column" });
}

/** Declarative CSS grid props merged with native div props. */
export interface GridProps extends BoxProps {
  readonly columns?: MaybeReactive<string | null | undefined>;
  readonly rows?: MaybeReactive<string | null | undefined>;
  readonly gap?: Space;
  readonly rowGap?: Space;
  readonly columnGap?: Space;
  readonly justify?: MaybeReactive<string | null | undefined>;
  readonly align?: MaybeReactive<string | null | undefined>;
  readonly inline?: boolean;
  readonly style?: StyleObject;
}

/** Creates a grid or inline-grid container. */
export function Grid({
  children,
  columns,
  rows,
  gap,
  rowGap,
  columnGap,
  justify,
  align,
  inline = false,
  style,
  ...props
}: GridProps = {}): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: withLayout(style, {
      display: inline ? "inline-grid" : "grid",
      gridTemplateColumns: columns,
      gridTemplateRows: rows,
      gap,
      rowGap,
      columnGap,
      justifyItems: justify,
      alignItems: align,
    }),
  });
}

export type ClusterProps = Omit<FlexProps, "direction" | "wrap">;

/** A wrapping row for tags, actions, navigation, and other inline groups. */
export function Cluster(props: ClusterProps = {}): HTMLDivElement {
  return Flex({ ...props, direction: "row", wrap: "wrap" });
}

/** Props for centering content in a grid container. */
export interface CenterProps extends BoxProps {
  readonly inline?: boolean;
  readonly style?: StyleObject;
}

/** Centers content on both axes. */
export function Center({
  children,
  inline = false,
  style,
  ...props
}: CenterProps = {}): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: withLayout(style, {
      display: inline ? "inline-grid" : "grid",
      placeItems: "center",
    }),
  });
}

/** Props for a centered, width-constrained content container. */
export interface ContainerProps extends BoxProps {
  readonly maxWidth?: Space;
  readonly gutter?: Space;
  readonly style?: StyleObject;
}

/** Creates a centered container with reactive max width and gutter. */
export function Container({
  children,
  maxWidth = "72rem",
  gutter = "1rem",
  style,
  ...props
}: ContainerProps = {}): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: withLayout(style, {
      width: "100%",
      maxWidth,
      marginInline: "auto",
      paddingInline: gutter,
    }),
  });
}

/** Props for an assistive-technology-hidden flexible spacer. */
export interface SpacerProps extends Omit<BoxProps, "children"> {
  readonly style?: StyleObject;
}

/** Creates a flexible spacer for flex layouts. */
export function Spacer({ style, ...props }: SpacerProps = {}): HTMLDivElement {
  return Div({
    ...props,
    "aria-hidden": "true",
    style: withLayout(style, { flex: "1 1 auto" }),
  });
}

/** Props for content constrained to a CSS aspect ratio. */
export interface AspectRatioProps extends BoxProps {
  readonly ratio?: MaybeReactive<string | number>;
  readonly style?: StyleObject;
}

/** Creates a native div with a configurable aspect ratio. */
export function AspectRatio({
  children,
  ratio = "16 / 9",
  style,
  ...props
}: AspectRatioProps = {}): HTMLDivElement {
  return Div({
    ...props,
    children,
    style: withLayout(style, { aspectRatio: ratio }),
  });
}
