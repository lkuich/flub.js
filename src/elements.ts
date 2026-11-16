import { element, type ElementProps } from "./dom.js";
import { getDocument } from "./platform.js";

/** A named, fully typed factory for one native HTML tag. */
export type ElementFactory<K extends keyof HTMLElementTagNameMap> = (
  props?: ElementProps<HTMLElementTagNameMap[K]>,
) => HTMLElementTagNameMap[K];

/** Creates a fully typed factory for a native HTML element. */
export function createElementFactory<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
): ElementFactory<K> {
  return (props) => element(tagName, props);
}

export const A = createElementFactory("a");
export const Abbr = createElementFactory("abbr");
export const Address = createElementFactory("address");
export const Area = createElementFactory("area");
export const Article = createElementFactory("article");
export const Aside = createElementFactory("aside");
export const Audio = createElementFactory("audio");
export const B = createElementFactory("b");
export const Base = createElementFactory("base");
export const Bdi = createElementFactory("bdi");
export const Bdo = createElementFactory("bdo");
export const Blockquote = createElementFactory("blockquote");
export const Body = createElementFactory("body");
export const Br = createElementFactory("br");
export const Button = createElementFactory("button");
export const Canvas = createElementFactory("canvas");
export const Caption = createElementFactory("caption");
export const Cite = createElementFactory("cite");
export const Code = createElementFactory("code");
export const Col = createElementFactory("col");
export const Colgroup = createElementFactory("colgroup");
export const Data = createElementFactory("data");
export const Datalist = createElementFactory("datalist");
export const Dd = createElementFactory("dd");
export const Del = createElementFactory("del");
export const Details = createElementFactory("details");
export const Dfn = createElementFactory("dfn");
export const Dialog = createElementFactory("dialog");
export const Div = createElementFactory("div");
export const Dl = createElementFactory("dl");
export const Dt = createElementFactory("dt");
export const Em = createElementFactory("em");
export const Embed = createElementFactory("embed");
export const Fieldset = createElementFactory("fieldset");
export const Figcaption = createElementFactory("figcaption");
export const Figure = createElementFactory("figure");
export const Footer = createElementFactory("footer");
export const Form = createElementFactory("form");
export const H1 = createElementFactory("h1");
export const H2 = createElementFactory("h2");
export const H3 = createElementFactory("h3");
export const H4 = createElementFactory("h4");
export const H5 = createElementFactory("h5");
export const H6 = createElementFactory("h6");
export const Head = createElementFactory("head");
export const Header = createElementFactory("header");
export const Hgroup = createElementFactory("hgroup");
export const Hr = createElementFactory("hr");
export const Html = createElementFactory("html");
export const I = createElementFactory("i");
export const Iframe = createElementFactory("iframe");
export const Img = createElementFactory("img");
export const Input = createElementFactory("input");
export const Ins = createElementFactory("ins");
export const Kbd = createElementFactory("kbd");
export const Label = createElementFactory("label");
export const Legend = createElementFactory("legend");
export const Li = createElementFactory("li");
export const LinkElement = createElementFactory("link");
export const Main = createElementFactory("main");
export const MapElement = createElementFactory("map");
export const Mark = createElementFactory("mark");
export const Menu = createElementFactory("menu");
export const Meta = createElementFactory("meta");
export const Meter = createElementFactory("meter");
export const Nav = createElementFactory("nav");
export const Noscript = createElementFactory("noscript");
export const ObjectElement = createElementFactory("object");
export const Ol = createElementFactory("ol");
export const Optgroup = createElementFactory("optgroup");
export const Option = createElementFactory("option");
export const Output = createElementFactory("output");
export const P = createElementFactory("p");
export const Picture = createElementFactory("picture");
export const Pre = createElementFactory("pre");
export const Progress = createElementFactory("progress");
export const Q = createElementFactory("q");
export const Rp = createElementFactory("rp");
export const Rt = createElementFactory("rt");
export const Ruby = createElementFactory("ruby");
export const S = createElementFactory("s");
export const Samp = createElementFactory("samp");
export const Script = createElementFactory("script");
export const Search = createElementFactory("search");
export const Section = createElementFactory("section");
export const Select = createElementFactory("select");
export const Slot = createElementFactory("slot");
export const Small = createElementFactory("small");
export const Source = createElementFactory("source");
export const Span = createElementFactory("span");
export const Strong = createElementFactory("strong");
export const Style = createElementFactory("style");
export const Sub = createElementFactory("sub");
export const Summary = createElementFactory("summary");
export const Sup = createElementFactory("sup");
export const Table = createElementFactory("table");
export const Tbody = createElementFactory("tbody");
export const Td = createElementFactory("td");
export const Template = createElementFactory("template");
export const Textarea = createElementFactory("textarea");
export const Tfoot = createElementFactory("tfoot");
export const Th = createElementFactory("th");
export const Thead = createElementFactory("thead");
export const Time = createElementFactory("time");
export const Title = createElementFactory("title");
export const Tr = createElementFactory("tr");
export const Track = createElementFactory("track");
export const U = createElementFactory("u");
export const Ul = createElementFactory("ul");
export const Var = createElementFactory("var");
export const Video = createElementFactory("video");
export const Wbr = createElementFactory("wbr");

export interface HProps extends ElementProps<HTMLHeadingElement> {
  readonly h?: 1 | 2 | 3 | 4 | 5 | 6;
}

/** Creates a heading whose native level can be selected at runtime. */
export function H({ h = 1, ...props }: HProps): HTMLHeadingElement {
  return element(`h${h}`, props);
}

/** Creates a non-breaking-space text node. */
export const Nbsp = (): Text => getDocument().createTextNode("\u00a0");

/** Creates a namespace-correct SVG element without requiring named wrappers. */
export function Svg<K extends keyof SVGElementTagNameMap>(
  tagName: K,
  props?: ElementProps<SVGElementTagNameMap[K]>,
): SVGElementTagNameMap[K] {
  return element(tagName, props, "svg");
}
