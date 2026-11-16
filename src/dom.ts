import {
  addOwnerCleanup,
  createOwner,
  disposeOwner,
  flushMounts,
  getOwner,
  runWithOwner,
  type Cleanup,
} from "./owner.js";
import {
  getDocument,
  isDOMNode,
  isStaticRendering,
  isTextNode,
} from "./platform.js";
import { effect, untrack } from "./reactive.js";

/** Scalar child values; booleans and nullish values render no text. */
export type PrimitiveChild =
  string | number | bigint | boolean | null | undefined;
/** Content accepted by flub DOM and component APIs. Functions create reactive regions. */
export type Child = Node | PrimitiveChild | (() => Child) | Iterable<Child>;
/** A callable value source tracked when read inside reactive work. */
export type Readable<T> = () => T;
/** Either a fixed value or a reactive value source. */
export type MaybeReactive<T> = T | Readable<T>;

/** Class binding input supporting strings, arrays, and conditional maps. */
export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | { readonly [className: string]: MaybeReactive<boolean> };

/** Style binding input supporting CSS text or reactive property maps. */
export type StyleValue =
  | string
  | null
  | undefined
  | {
      readonly [property: string]: MaybeReactive<
        string | number | null | undefined
      >;
    };

/** Event handler plus native `addEventListener` options. */
export interface EventBinding {
  readonly handler: EventListenerOrEventListenerObject;
  readonly options?: boolean | AddEventListenerOptions;
}

interface BaseElementProps<E extends Element> {
  readonly children?: Child;
  readonly text?: MaybeReactive<PrimitiveChild>;
  readonly class?: MaybeReactive<ClassValue>;
  readonly className?: MaybeReactive<ClassValue>;
  readonly style?: MaybeReactive<StyleValue>;
  readonly ref?: (element: E) => void | Cleanup;
}

type NativeElementProps<E extends Element> = E extends SVGElement
  ? object
  : {
      readonly [
        K in keyof E as K extends keyof BaseElementProps<E>
          ? never
          : K extends
                "children" | "text" | "class" | "className" | "style" | "ref"
            ? never
            : K extends `on${string}`
              ? never
              : E[K] extends (...args: any[]) => any
                ? never
                : K
      ]?: MaybeReactive<E[K] | null | undefined>;
    };

type EventHandler<
  E extends Element,
  K extends keyof GlobalEventHandlersEventMap,
> = (
  event: GlobalEventHandlersEventMap[K] & { readonly currentTarget: E },
) => void;

type NativeEventProps<E extends Element> = {
  readonly [
    K in keyof GlobalEventHandlersEventMap as `on${Capitalize<K>}`
  ]?: EventHandler<E, K>;
} & {
  readonly [K in keyof GlobalEventHandlersEventMap as `on${K}`]?: EventHandler<
    E,
    K
  >;
};

/** Typed native element properties plus flub children, binding, event, and ref props. */
export type ElementProps<E extends Element = Element> = BaseElementProps<E> &
  NativeElementProps<E> &
  NativeEventProps<E> & {
    readonly [property: string]: unknown;
  };

/** A component factory that executes once and returns native-compatible child content. */
export type Component<P = void> = [P] extends [void]
  ? () => Child
  : (props: P) => Child;
/** A native DOM target that can own a mounted flub root. */
export type MountTarget = Element | DocumentFragment;

const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const XLINK_NAMESPACE = "http://www.w3.org/1999/xlink";
const ATTRIBUTE_ONLY = new Set(["form", "list", "role"]);

function isIterable(value: unknown): value is Iterable<Child> {
  return (
    value !== null &&
    value !== undefined &&
    typeof value !== "string" &&
    typeof (value as { [Symbol.iterator]?: unknown })[Symbol.iterator] ===
      "function"
  );
}

function primitiveText(value: PrimitiveChild): string | null {
  if (value === null || value === undefined || typeof value === "boolean")
    return null;
  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "bigint"
  ) {
    return String(value);
  }
  return null;
}

export function removeNodes(nodes: readonly Node[]): void {
  for (const node of nodes) node.parentNode?.removeChild(node);
}

function insertBeforeEnd(end: Comment, fragment: DocumentFragment): void {
  end.parentNode?.insertBefore(fragment, end);
}

function normalizeInto(parent: Node, child: Child): void {
  if (typeof child === "function") {
    parent.appendChild(createReactiveRegion(child));
    return;
  }

  if (isDOMNode(child)) {
    parent.appendChild(child);
    return;
  }

  const text = primitiveText(child as PrimitiveChild);
  if (text !== null) {
    parent.appendChild(
      (parent.ownerDocument ?? getDocument()).createTextNode(text),
    );
    return;
  }

  if (child === null || child === undefined || typeof child === "boolean")
    return;

  if (isIterable(child)) {
    for (const nestedChild of child) normalizeInto(parent, nestedChild);
    return;
  }

  throw new TypeError(
    `Unsupported flub child: ${Object.prototype.toString.call(child)}`,
  );
}

/** Normalizes any supported child value into a document fragment. */
export function normalizeChild(child: Child): DocumentFragment {
  const fragment = getDocument().createDocumentFragment();
  normalizeInto(fragment, child);
  return fragment;
}

function createReactiveRegion(read: () => Child): DocumentFragment {
  if (!getOwner()) {
    throw new Error(
      "Reactive children must be created inside mount(), component(), or createRoot().",
    );
  }

  if (isStaticRendering()) return normalizeChild(untrack(read));

  const document = getDocument();
  const fragment = document.createDocumentFragment();
  const start = document.createComment("flub");
  const end = document.createComment("/flub");
  let nodes: Node[] = [];

  fragment.append(start, end);

  effect(() => {
    const value = read();
    const text = primitiveText(value as PrimitiveChild);

    if (text !== null) {
      if (nodes.length === 1 && isTextNode(nodes[0])) {
        nodes[0].data = text;
      } else {
        removeNodes(nodes);
        const textNode = document.createTextNode(text);
        end.parentNode?.insertBefore(textNode, end);
        nodes = [textNode];
      }
    } else if (
      value === null ||
      value === undefined ||
      typeof value === "boolean"
    ) {
      removeNodes(nodes);
      nodes = [];
    } else if (isDOMNode(value) && nodes.length === 1 && nodes[0] === value) {
      // The accessor can depend on signals while deliberately returning the
      // same native node. Leave it connected so focus and selection survive.
    } else {
      const nextFragment = untrack(() => normalizeChild(value));
      const nextNodes = [...nextFragment.childNodes];
      const retained = new Set<Node>(nextNodes);
      removeNodes(nodes.filter((node) => !retained.has(node)));
      insertBeforeEnd(end, nextFragment);
      nodes = nextNodes;
    }

    const runOwner = getOwner();
    if (runOwner?.parent?.mounted) flushMounts(runOwner);
  });

  return fragment;
}

function bind<T>(value: MaybeReactive<T>, apply: (nextValue: T) => void): void {
  if (typeof value === "function") {
    if (!getOwner()) {
      throw new Error(
        "Reactive DOM properties must be created inside a flub owner.",
      );
    }
    if (isStaticRendering()) apply((value as Readable<T>)());
    else effect(() => apply((value as Readable<T>)()));
  } else {
    apply(value);
  }
}

function resolveClass(value: ClassValue): string[] {
  if (value === null || value === undefined || value === false) return [];
  if (typeof value === "string" || typeof value === "number")
    return [String(value)];
  if (value === true) return [];
  if (Array.isArray(value)) return value.flatMap(resolveClass);

  const classes: string[] = [];
  for (const [className, enabled] of Object.entries(value)) {
    const resolved = typeof enabled === "function" ? enabled() : enabled;
    if (resolved) classes.push(className);
  }
  return classes;
}

function reactiveClass(value: MaybeReactive<ClassValue>): boolean {
  if (typeof value === "function") return true;
  if (Array.isArray(value)) return value.some(reactiveClass);
  if (value && typeof value === "object") {
    return Object.values(value).some(
      (enabled) => typeof enabled === "function",
    );
  }
  return false;
}

function bindClass(element: Element, value: MaybeReactive<ClassValue>): void {
  const apply = (): void => {
    const classValue =
      typeof value === "function" ? (value as Readable<ClassValue>)() : value;
    const className = resolveClass(classValue).join(" ");
    if (className) element.setAttribute("class", className);
    else element.removeAttribute("class");
  };

  if (reactiveClass(value) && !isStaticRendering()) {
    if (!getOwner()) throw new Error("Reactive classes require a flub owner.");
    effect(apply);
  } else apply();
}

function cssName(property: string): string {
  if (property.startsWith("--") || property.includes("-")) return property;
  return property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

const UNITLESS_CSS = new Set([
  "animation-iteration-count",
  "column-count",
  "flex",
  "flex-grow",
  "flex-shrink",
  "font-weight",
  "grid-column",
  "grid-row",
  "line-height",
  "opacity",
  "order",
  "scale",
  "z-index",
  "zoom",
]);

function cssValue(property: string, value: string | number): string {
  if (typeof value !== "number" || value === 0 || UNITLESS_CSS.has(property))
    return String(value);
  return `${value}px`;
}

function bindStyle(element: Element, value: MaybeReactive<StyleValue>): void {
  const apply = (): void => {
    const styleValue =
      typeof value === "function" ? (value as Readable<StyleValue>)() : value;
    if (typeof styleValue === "string") {
      element.setAttribute("style", styleValue);
      return;
    }

    element.removeAttribute("style");
    if (!styleValue) return;

    for (const [property, propertyValue] of Object.entries(styleValue)) {
      const resolved =
        typeof propertyValue === "function" ? propertyValue() : propertyValue;
      if (resolved === null || resolved === undefined) continue;
      const normalizedProperty = cssName(property);
      (element as HTMLElement | SVGElement).style.setProperty(
        normalizedProperty,
        cssValue(normalizedProperty, resolved),
      );
    }
  };

  const reactive =
    typeof value === "function" ||
    (value !== null &&
      typeof value === "object" &&
      Object.values(value).some(
        (propertyValue) => typeof propertyValue === "function",
      ));

  if (reactive && !isStaticRendering()) {
    if (!getOwner()) throw new Error("Reactive styles require a flub owner.");
    effect(apply);
  } else apply();
}

function parseEventName(property: string): string | null {
  if (property.startsWith("on:")) return property.slice(3);
  if (property.length > 2 && property.startsWith("on"))
    return property.slice(2).toLowerCase();
  return null;
}

function isEventListenerObject(value: unknown): value is EventListenerObject {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as EventListenerObject).handleEvent === "function"
  );
}

function bindEvent(
  element: Element,
  eventName: string,
  binding: unknown,
): void {
  if (binding === null || binding === undefined) return;

  let handler: EventListenerOrEventListenerObject;
  let options: boolean | AddEventListenerOptions | undefined;

  if (typeof binding === "function" || isEventListenerObject(binding)) {
    handler = binding as EventListenerOrEventListenerObject;
  } else if (
    typeof binding === "object" &&
    binding !== null &&
    "handler" in binding &&
    (typeof (binding as EventBinding).handler === "function" ||
      isEventListenerObject((binding as EventBinding).handler))
  ) {
    handler = (binding as EventBinding).handler;
    options = (binding as EventBinding).options;
  } else {
    throw new TypeError(
      `Event property on${eventName} must be a function or EventBinding.`,
    );
  }

  if (isStaticRendering()) return;

  element.addEventListener(eventName, handler, options);
  addOwnerCleanup(getOwner(), () =>
    element.removeEventListener(eventName, handler, options),
  );
}

function resetProperty(element: Element, property: string): void {
  const target = element as unknown as Record<string, unknown>;
  const currentValue = target[property];

  if (typeof currentValue === "boolean") target[property] = false;
  else if (typeof currentValue === "string") target[property] = "";
  element.removeAttribute(property);
}

function setAttributeValue(
  element: Element,
  property: string,
  value: unknown,
): void {
  if (value === false || value === null || value === undefined) {
    element.removeAttribute(property);
  } else if (value === true) {
    element.setAttribute(property, "");
  } else if (property === "xlink:href") {
    element.setAttributeNS(XLINK_NAMESPACE, property, String(value));
  } else {
    element.setAttribute(property, String(value));
  }
}

function setDOMValue(element: Element, property: string, value: unknown): void {
  if (property.startsWith("attr:")) {
    setAttributeValue(element, property.slice(5), value);
    return;
  }

  const explicitProperty = property.startsWith("prop:");
  const name = explicitProperty ? property.slice(5) : property;

  if (isStaticRendering() && name === "htmlFor") {
    setAttributeValue(element, "for", value);
    return;
  }

  if (
    isStaticRendering() &&
    name === "value" &&
    element.localName === "select"
  ) {
    const selectedValue = String(value ?? "");
    for (const option of element.querySelectorAll("option")) {
      if (option.getAttribute("value") === selectedValue) {
        option.setAttribute("selected", "");
      } else {
        option.removeAttribute("selected");
      }
    }
    return;
  }

  const target = element as unknown as Record<string, unknown>;
  const useProperty =
    explicitProperty ||
    (element.namespaceURI === HTML_NAMESPACE &&
      name in element &&
      !ATTRIBUTE_ONLY.has(name));

  if (useProperty) {
    if (value === null || value === undefined) resetProperty(element, name);
    else target[name] = value;

    if (typeof target[name] === "boolean") {
      if (target[name]) element.setAttribute(name, "");
      else element.removeAttribute(name);
    }
  } else {
    setAttributeValue(element, name, value);
  }
}

function applyProps<E extends Element>(
  element: E,
  props: ElementProps<E>,
): void {
  if ("text" in props && "children" in props) {
    throw new Error("A flub element cannot receive both text and children.");
  }

  let ref: ((target: E) => void | Cleanup) | undefined;
  let selectValue: MaybeReactive<unknown> | undefined;

  for (const [property, value] of Object.entries(props)) {
    if (property === "children") {
      if (value !== undefined)
        element.appendChild(normalizeChild(value as Child));
      continue;
    }

    if (property === "text") {
      const textNode = element.ownerDocument.createTextNode("");
      element.appendChild(textNode);
      bind(value as MaybeReactive<PrimitiveChild>, (nextValue) => {
        textNode.data = primitiveText(nextValue) ?? "";
      });
      continue;
    }

    if (property === "class" || property === "className") {
      bindClass(element, value as MaybeReactive<ClassValue>);
      continue;
    }

    if (property === "style") {
      bindStyle(element, value as MaybeReactive<StyleValue>);
      continue;
    }

    if (property === "ref") {
      if (typeof value !== "function")
        throw new TypeError("A flub ref must be a function.");
      ref = value as (target: E) => void | Cleanup;
      continue;
    }

    // A select's options must exist before its value can select one.
    if (property === "value" && element.localName === "select") {
      selectValue = value as MaybeReactive<unknown>;
      continue;
    }

    if (
      property === "innerHTML" ||
      property === "outerHTML" ||
      property === "dangerouslySetInnerHTML"
    ) {
      throw new Error(
        `${property} is intentionally unsupported. Construct DOM nodes explicitly instead.`,
      );
    }

    const eventName = parseEventName(property);
    if (eventName) {
      bindEvent(element, eventName, value);
      continue;
    }

    bind(value as MaybeReactive<unknown>, (nextValue) =>
      setDOMValue(element, property, nextValue),
    );
  }

  if (selectValue !== undefined) {
    bind(selectValue, (nextValue) => setDOMValue(element, "value", nextValue));
  }

  if (ref && !isStaticRendering()) {
    const cleanup = ref(element);
    if (typeof cleanup === "function") addOwnerCleanup(getOwner(), cleanup);
  }
}

/** Creates a native HTML or SVG element and applies flub's typed bindings. */
export function element<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  props?: ElementProps<HTMLElementTagNameMap[K]>,
): HTMLElementTagNameMap[K];
export function element<K extends keyof SVGElementTagNameMap>(
  tagName: K,
  props: ElementProps<SVGElementTagNameMap[K]> | undefined,
  namespace: "svg",
): SVGElementTagNameMap[K];
export function element(
  tagName: string,
  props: ElementProps = {},
  namespace?: "html" | "svg",
): Element {
  const document = getDocument();
  const element =
    namespace === "svg"
      ? document.createElementNS(SVG_NAMESPACE, tagName)
      : document.createElement(tagName);
  applyProps(element, props);
  return element;
}

/** Alias for `element`, retained as a concise dynamic element factory. */
export const Frag = element;

/** Executes a nested component in its own lifecycle and context owner. */
export function component<P>(factory: Component<P>, props: P): Child;
export function component(factory: Component<void>): Child;
export function component<P>(factory: Component<P>, props?: P): Child {
  const parent = getOwner();
  if (!parent)
    throw new Error(
      "component() must be called inside mount() or createRoot().",
    );

  const owner = createOwner(parent);
  try {
    return runWithOwner(owner, () =>
      (factory as (componentProps: P | undefined) => Child)(props),
    );
  } catch (error) {
    disposeOwner(owner);
    throw error;
  }
}

/** Replaces a target's contents with an owned component root and returns cleanup. */
export function mount<P>(
  container: MountTarget,
  factory: Component<P>,
  props: P,
): Cleanup;
export function mount(
  container: MountTarget,
  factory: Component<void>,
): Cleanup;
export function mount<P>(
  container: MountTarget,
  factory: Component<P>,
  props?: P,
): Cleanup {
  const owner = createOwner(null);
  const document = container.ownerDocument;
  const start = document.createComment("flub-root");
  const end = document.createComment("/flub-root");
  let disposed = false;

  const removeMountedRange = (): void => {
    let node: Node | null = start;
    while (node) {
      const next: Node | null = node.nextSibling;
      node.parentNode?.removeChild(node);
      if (node === end) break;
      node = next;
    }
  };

  try {
    const content = runWithOwner(owner, () => {
      const child = (factory as (componentProps: P | undefined) => Child)(
        props,
      );
      return normalizeChild(child);
    });
    container.replaceChildren(start, content, end);
    flushMounts(owner);
  } catch (error) {
    let cleanupError: unknown;
    try {
      disposeOwner(owner);
    } catch (cleanupFailure) {
      cleanupError = cleanupFailure;
    } finally {
      removeMountedRange();
    }

    if (cleanupError !== undefined) {
      throw new AggregateError(
        [error, cleanupError],
        "Mounting and cleaning up a flub root both failed.",
        { cause: error },
      );
    }
    throw error;
  }

  return () => {
    if (disposed) return;
    disposed = true;
    try {
      disposeOwner(owner);
    } finally {
      removeMountedRange();
    }
  };
}

/** Creates an owned lifecycle around existing DOM without replacing it. */
export function enhance<T extends ParentNode>(
  root: T,
  setup: (root: T) => void | Cleanup,
): Cleanup {
  const owner = createOwner(null);
  let disposed = false;

  try {
    const cleanup = runWithOwner(owner, () => setup(root));
    if (typeof cleanup === "function") addOwnerCleanup(owner, cleanup);
    flushMounts(owner);
  } catch (error) {
    disposeOwner(owner);
    throw error;
  }

  return () => {
    if (disposed) return;
    disposed = true;
    disposeOwner(owner);
  };
}

/** Mounts already-constructed child content into a target. */
export function App(
  container: MountTarget,
  props: { readonly children: Child },
): Cleanup {
  return mount(container, () => props.children);
}
