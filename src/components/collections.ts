import { For, type ForOptions } from "../control-flow.js";
import { type Child, type ElementProps } from "../dom.js";
import { A, Dd, Dl, Dt, Li, Nav, Ol, Span, Ul } from "../elements.js";
import type { Accessor } from "../reactive.js";

interface CollectionProps<T, K> {
  readonly items: () => Iterable<T>;
  readonly render?: (item: Accessor<T>, index: Accessor<number>) => Child;
  readonly key?: ForOptions<T, K>["key"];
  readonly fallback?: () => Child;
}

/** Props for a reactive keyed unordered list. */
export interface ListProps<T, K>
  extends
    Omit<ElementProps<HTMLUListElement>, "children">,
    CollectionProps<T, K> {}

/** Renders a keyed collection as a semantic unordered list. */
export function List<T, K = T>({
  items,
  render,
  key,
  fallback,
  ...props
}: ListProps<T, K>): HTMLUListElement {
  const options: ForOptions<T, K> = {};
  if (key) Object.assign(options, { key });
  if (fallback) {
    Object.assign(options, { fallback: () => Li({ children: fallback() }) });
  }
  return Ul({
    ...props,
    children: For(
      items,
      (item, index) =>
        Li({ children: render ? render(item, index) : () => String(item()) }),
      options,
    ),
  });
}

/** Props for a reactive keyed ordered list. */
export interface OrderedListProps<T, K>
  extends
    Omit<ElementProps<HTMLOListElement>, "children">,
    CollectionProps<T, K> {}

/** Renders a keyed collection as a semantic ordered list. */
export function OrderedList<T, K = T>({
  items,
  render,
  key,
  fallback,
  ...props
}: OrderedListProps<T, K>): HTMLOListElement {
  const options: ForOptions<T, K> = {};
  if (key) Object.assign(options, { key });
  if (fallback) {
    Object.assign(options, { fallback: () => Li({ children: fallback() }) });
  }
  return Ol({
    ...props,
    children: For(
      items,
      (item, index) =>
        Li({ children: render ? render(item, index) : () => String(item()) }),
      options,
    ),
  });
}

/** Props for reactive term-and-description pairs. */
export interface DescriptionListProps<T, K> extends Omit<
  ElementProps<HTMLDListElement>,
  "children"
> {
  readonly items: () => Iterable<T>;
  readonly term: (item: Accessor<T>, index: Accessor<number>) => Child;
  readonly details: (item: Accessor<T>, index: Accessor<number>) => Child;
  readonly key?: ForOptions<T, K>["key"];
  readonly fallback?: () => Child;
}

/** Renders a keyed collection as a semantic description list. */
export function DescriptionList<T, K = T>({
  items,
  term,
  details,
  key,
  fallback,
  ...props
}: DescriptionListProps<T, K>): HTMLDListElement {
  const options: ForOptions<T, K> = {};
  if (key) Object.assign(options, { key });
  if (fallback) Object.assign(options, { fallback });
  return Dl({
    ...props,
    children: For(
      items,
      (item, index) => [
        Dt({ children: term(item, index) }),
        Dd({ children: details(item, index) }),
      ],
      options,
    ),
  });
}

/** One link or current-page item in a breadcrumb trail. */
export interface BreadcrumbItem {
  readonly label: Child;
  readonly href?: string;
  readonly current?: boolean;
}

/** Props for accessible breadcrumb navigation. */
export interface BreadcrumbsProps extends Omit<
  ElementProps<HTMLElement>,
  "children"
> {
  readonly items: readonly BreadcrumbItem[];
  readonly label?: string;
  readonly separator?: Child;
}

/** Renders accessible breadcrumb navigation with a configurable separator. */
export function Breadcrumbs({
  items,
  label = "Breadcrumb",
  separator = "/",
  ...props
}: BreadcrumbsProps): HTMLElement {
  return Nav({
    ...props,
    "aria-label": label,
    children: Ol({
      children: items.map((item, index) =>
        Li({
          children: [
            item.href && !item.current
              ? A({ href: item.href, children: item.label })
              : Span({
                  "aria-current": item.current ? "page" : undefined,
                  children: item.label,
                }),
            index < items.length - 1
              ? Span({ "aria-hidden": "true", children: separator })
              : null,
          ],
        }),
      ),
    }),
  });
}
