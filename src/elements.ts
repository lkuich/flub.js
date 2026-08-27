import { element, type ElementProps } from "./dom.js";

const html =
  <K extends keyof HTMLElementTagNameMap>(tagName: K) =>
  (
    props: ElementProps<HTMLElementTagNameMap[K]> = {} as ElementProps<
      HTMLElementTagNameMap[K]
    >,
  ) =>
    element(tagName, props);

export const A = html("a");
export const Br = html("br");
export const Button = html("button");
export const Div = html("div");
export const Form = html("form");
export const Hr = html("hr");
export const Img = html("img");
export const Input = html("input");
export const Label = html("label");
export const Li = html("li");
export const P = html("p");
export const Span = html("span");
export const Ul = html("ul");

export const H = ({
  h = 1,
  ...props
}: ElementProps<HTMLHeadingElement> & {
  readonly h?: 1 | 2 | 3 | 4 | 5 | 6;
}): HTMLHeadingElement => {
  switch (h) {
    case 1:
      return element("h1", props);
    case 2:
      return element("h2", props);
    case 3:
      return element("h3", props);
    case 4:
      return element("h4", props);
    case 5:
      return element("h5", props);
    case 6:
      return element("h6", props);
  }
};

export const Nbsp = () => document.createTextNode("\u00a0");

export function Svg<K extends keyof SVGElementTagNameMap>(
  tagName: K,
  props: ElementProps<SVGElementTagNameMap[K]> = {} as ElementProps<
    SVGElementTagNameMap[K]
  >,
): SVGElementTagNameMap[K] {
  return element(tagName, props, "svg");
}
