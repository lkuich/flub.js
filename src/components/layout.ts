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

export interface BoxProps extends ElementProps<HTMLDivElement> {
  readonly children?: Child;
}

export function Box(props: BoxProps = {}): HTMLDivElement {
  return Div(props);
}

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

export function Row(props: Omit<FlexProps, "direction"> = {}): HTMLDivElement {
  return Flex({ ...props, direction: "row" });
}

export function Column(
  props: Omit<FlexProps, "direction"> = {},
): HTMLDivElement {
  return Flex({ ...props, direction: "column" });
}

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

export interface CenterProps extends BoxProps {
  readonly inline?: boolean;
  readonly style?: StyleObject;
}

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

export interface ContainerProps extends BoxProps {
  readonly maxWidth?: Space;
  readonly gutter?: Space;
  readonly style?: StyleObject;
}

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

export interface SpacerProps extends Omit<BoxProps, "children"> {
  readonly style?: StyleObject;
}

export function Spacer({ style, ...props }: SpacerProps = {}): HTMLDivElement {
  return Div({
    ...props,
    "aria-hidden": "true",
    style: withLayout(style, { flex: "1 1 auto" }),
  });
}

export interface AspectRatioProps extends BoxProps {
  readonly ratio?: MaybeReactive<string | number>;
  readonly style?: StyleObject;
}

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
