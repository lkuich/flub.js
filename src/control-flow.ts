import {
  normalizeChild,
  removeNodes,
  type Child,
  type MountTarget,
} from "./dom.js";
import {
  addOwnerCleanup,
  createOwner,
  disposeOwner,
  flushMounts,
  getOwner,
  handleOwnerError,
  onCleanup,
  runWithOwner,
  type Owner,
} from "./owner.js";
import { getDocument, isStaticRendering } from "./platform.js";
import {
  effect,
  signal,
  untrack,
  type Accessor,
  type Signal,
} from "./reactive.js";

/** Key selection and empty state for a `For()` collection. */
export interface ForOptions<T, K> {
  readonly key?: (item: T, index: number) => K;
  readonly fallback?: () => Child;
}

/** Content and fallback factories for an owned error boundary. */
export interface ErrorBoundaryProps {
  readonly children: () => Child;
  readonly fallback: (error: unknown, reset: () => void) => Child;
}

/** Target and content factory for a logical-owner-preserving portal. */
export interface PortalProps {
  readonly target: MountTarget;
  readonly children: () => Child;
}

interface ItemRecord<T, K> {
  readonly key: K;
  readonly owner: Owner;
  readonly item: Signal<T>;
  readonly index: Signal<number>;
  readonly nodes: Node[];
}

function requireOwner(feature: string): Owner {
  const owner = getOwner();
  if (!owner)
    throw new Error(
      `${feature} must be created inside mount(), component(), or createRoot().`,
    );
  return owner;
}

function combineErrors(
  primary: unknown,
  secondary: unknown,
  message: string,
): unknown {
  if (secondary === undefined) return primary;
  return new AggregateError([primary, secondary], message);
}

/** Contains synchronous and scheduled errors from an owned subtree. */
export function ErrorBoundary({
  children,
  fallback,
}: ErrorBoundaryProps): DocumentFragment {
  const parentOwner = requireOwner("ErrorBoundary()");
  const owner = createOwner(parentOwner);
  const document = getDocument();
  const fragment = document.createDocumentFragment();
  const start = document.createComment("flub-error-boundary");
  const end = document.createComment("/flub-error-boundary");
  let regionOwner: Owner | null = null;
  let nodes: Node[] = [];
  let phase: "content" | "fallback" | "empty" = "empty";

  fragment.append(start, end);

  const clearRegion = (): unknown => {
    const previousOwner = regionOwner;
    regionOwner = null;
    let cleanupError: unknown;

    if (previousOwner) {
      try {
        disposeOwner(previousOwner);
      } catch (error) {
        cleanupError = error;
      }
    }

    removeNodes(nodes);
    nodes = [];
    phase = "empty";
    return cleanupError;
  };

  const render = (
    nextPhase: "content" | "fallback",
    factory: () => Child,
  ): void => {
    const nextOwner = createOwner(owner);
    regionOwner = nextOwner;
    phase = nextPhase;

    try {
      const nextFragment = runWithOwner(nextOwner, () =>
        untrack(() => normalizeChild(factory())),
      );
      nodes = [...nextFragment.childNodes];
      end.parentNode?.insertBefore(nextFragment, end);
      if (owner.mounted) flushMounts(nextOwner);
    } catch (error) {
      let cleanupError: unknown;
      try {
        disposeOwner(nextOwner);
      } catch (cleanupFailure) {
        cleanupError = cleanupFailure;
      }
      if (regionOwner === nextOwner) regionOwner = null;
      removeNodes(nodes);
      nodes = [];
      phase = "empty";
      throw combineErrors(
        error,
        cleanupError,
        "Rendering and cleaning up a flub error boundary both failed.",
      );
    }
  };

  const renderFallback = (error: unknown): void => {
    const cleanupError = clearRegion();
    const reportedError = combineErrors(
      error,
      cleanupError,
      "A flub subtree and its cleanup both failed.",
    );
    render("fallback", () => fallback(reportedError, reset));
  };

  const renderContent = (): void => {
    const cleanupError = clearRegion();
    if (cleanupError !== undefined) throw cleanupError;
    render("content", children);
  };

  const reset = (): void => {
    if (owner.disposed) return;
    try {
      renderContent();
    } catch (error) {
      try {
        renderFallback(error);
      } catch (fallbackError) {
        // A failed fallback belongs to the next boundary up the owner tree.
        const previousHandler = owner.errorHandler;
        owner.errorHandler = null;
        try {
          handleOwnerError(owner, fallbackError);
        } finally {
          owner.errorHandler = previousHandler;
        }
      }
    }
  };

  owner.errorHandler = (error) => {
    if (phase === "fallback") throw error;
    renderFallback(error);
  };

  try {
    renderContent();
  } catch (error) {
    try {
      renderFallback(error);
    } catch (fallbackError) {
      disposeOwner(owner);
      throw fallbackError;
    }
  }

  return fragment;
}

/** Renders content into another DOM target while retaining logical ownership. */
export function Portal({
  target,
  children,
}: PortalProps): Comment | DocumentFragment {
  const parentOwner = requireOwner("Portal()");
  const owner = createOwner(parentOwner);
  const document = target.ownerDocument;

  if (isStaticRendering()) {
    try {
      return runWithOwner(owner, () =>
        untrack(() => normalizeChild(children())),
      );
    } catch (error) {
      disposeOwner(owner);
      throw error;
    }
  }

  const placeholder = document.createComment("flub-portal");
  const start = document.createComment("flub-portal-root");
  const end = document.createComment("/flub-portal-root");

  const removePortalRange = (): void => {
    let node: Node | null = start;
    while (node) {
      const next: Node | null = node.nextSibling;
      node.parentNode?.removeChild(node);
      if (node === end) break;
      node = next;
    }
  };

  addOwnerCleanup(owner, removePortalRange);

  try {
    const content = runWithOwner(owner, () =>
      untrack(() => normalizeChild(children())),
    );
    target.append(start, content, end);
    if (parentOwner.mounted) flushMounts(owner);
  } catch (error) {
    disposeOwner(owner);
    throw error;
  }

  return placeholder;
}

function insertRecords<T, K>(
  end: Comment,
  records: readonly ItemRecord<T, K>[],
): void {
  const parent = end.parentNode;
  if (!parent) return;

  let reference: Node = end;
  for (
    let recordIndex = records.length - 1;
    recordIndex >= 0;
    recordIndex -= 1
  ) {
    const record = records[recordIndex];
    if (!record) continue;

    for (
      let nodeIndex = record.nodes.length - 1;
      nodeIndex >= 0;
      nodeIndex -= 1
    ) {
      const node = record.nodes[nodeIndex];
      if (!node) continue;
      if (node.nextSibling !== reference) parent.insertBefore(node, reference);
      reference = node;
    }
  }
}

/** Owns one conditional branch and disposes it whenever the condition changes. */
export function Show(
  when: () => unknown,
  truthy: () => Child,
  fallback: () => Child = () => null,
): DocumentFragment {
  const parentOwner = requireOwner("Show()");
  const owner = createOwner(parentOwner);
  const document = getDocument();

  if (isStaticRendering()) {
    const branchOwner = createOwner(owner);
    try {
      return runWithOwner(branchOwner, () =>
        untrack(() => normalizeChild(when() ? truthy() : fallback())),
      );
    } catch (error) {
      disposeOwner(branchOwner);
      throw error;
    }
  }

  const fragment = document.createDocumentFragment();
  const start = document.createComment("flub-show");
  const end = document.createComment("/flub-show");
  let branchOwner: Owner | null = null;
  let initialized = false;
  let currentVisible = false;
  let nodes: Node[] = [];

  fragment.append(start, end);

  runWithOwner(owner, () => {
    effect(() => {
      const visible = Boolean(when());
      if (initialized && visible === currentVisible) return;

      if (branchOwner) disposeOwner(branchOwner);
      branchOwner = createOwner(owner);

      let nextFragment: DocumentFragment;
      try {
        nextFragment = runWithOwner(branchOwner, () => {
          const content = untrack(() => (visible ? truthy() : fallback()));
          return untrack(() => normalizeChild(content));
        });
      } catch (error) {
        disposeOwner(branchOwner);
        branchOwner = null;
        throw error;
      }

      const nextNodes = [...nextFragment.childNodes];

      removeNodes(nodes);
      end.parentNode?.insertBefore(nextFragment, end);
      nodes = nextNodes;
      initialized = true;
      currentVisible = visible;

      if (owner.mounted) flushMounts(branchOwner);
    });
  });

  return fragment;
}

/** Reconciles keyed native nodes while preserving item identity and ownership. */
export function For<T, K = T>(
  items: () => Iterable<T>,
  render: (item: Accessor<T>, index: Accessor<number>) => Child,
  options: ForOptions<T, K> = {},
): DocumentFragment {
  const parentOwner = requireOwner("For()");
  const owner = createOwner(parentOwner);
  const document = getDocument();

  if (isStaticRendering()) {
    const fragment = document.createDocumentFragment();
    const values = [...items()];
    const keyFor = options.key ?? ((item: T) => item as unknown as K);
    const seen = new Set<K>();

    if (values.length === 0) {
      if (options.fallback) {
        fragment.appendChild(
          runWithOwner(createOwner(owner), () =>
            normalizeChild(options.fallback?.() ?? null),
          ),
        );
      }
      return fragment;
    }

    for (let index = 0; index < values.length; index += 1) {
      const value = values[index];
      if (value === undefined && !(index in values)) continue;
      const key = keyFor(value as T, index);
      if (seen.has(key))
        throw new Error(`For() received the duplicate key ${String(key)}.`);
      seen.add(key);

      const itemOwner = createOwner(owner);
      try {
        fragment.appendChild(
          runWithOwner(itemOwner, () =>
            normalizeChild(render(signal(value as T), signal(index))),
          ),
        );
      } catch (error) {
        disposeOwner(itemOwner);
        throw error;
      }
    }

    return fragment;
  }

  const fragment = document.createDocumentFragment();
  const start = document.createComment("flub-for");
  const end = document.createComment("/flub-for");
  const records = new Map<K, ItemRecord<T, K>>();
  let fallbackOwner: Owner | null = null;
  let fallbackNodes: Node[] = [];

  fragment.append(start, end);

  runWithOwner(owner, () => {
    onCleanup(() => records.clear());

    effect(() => {
      const values = [...items()];
      const keyFor = options.key ?? ((item: T) => item as unknown as K);
      const keyedValues = untrack(() =>
        values.map((item, index) => [keyFor(item, index), item] as const),
      );
      const seen = new Set<K>();

      for (const [key] of keyedValues) {
        if (seen.has(key))
          throw new Error(`For() received the duplicate key ${String(key)}.`);
        seen.add(key);
      }

      const nextRecords: ItemRecord<T, K>[] = [];

      for (let index = 0; index < keyedValues.length; index += 1) {
        const keyedValue = keyedValues[index];
        if (!keyedValue) continue;
        const [key, value] = keyedValue;
        let record = records.get(key);

        if (record) {
          record.item.set(value);
          record.index.set(index);
        } else {
          const itemOwner = createOwner(owner);
          try {
            const item = signal(value);
            const itemIndex = signal(index);
            const itemFragment = runWithOwner(itemOwner, () =>
              untrack(() => normalizeChild(render(item, itemIndex))),
            );

            record = {
              key,
              owner: itemOwner,
              item,
              index: itemIndex,
              nodes: [...itemFragment.childNodes],
            };
            records.set(key, record);
          } catch (error) {
            disposeOwner(itemOwner);
            throw error;
          }
        }

        nextRecords.push(record);
      }

      for (const [key, record] of records) {
        if (seen.has(key)) continue;
        removeNodes(record.nodes);
        disposeOwner(record.owner);
        records.delete(key);
      }

      if (nextRecords.length > 0) {
        removeNodes(fallbackNodes);
        fallbackNodes = [];
        if (fallbackOwner) {
          const ownerToDispose = fallbackOwner;
          fallbackOwner = null;
          disposeOwner(ownerToDispose);
        }
        insertRecords(end, nextRecords);
      } else if (options.fallback && fallbackNodes.length === 0) {
        fallbackOwner = createOwner(owner);
        const fallbackFragment = runWithOwner(fallbackOwner, () =>
          untrack(() => normalizeChild(options.fallback?.() ?? null)),
        );
        fallbackNodes = [...fallbackFragment.childNodes];
        end.parentNode?.insertBefore(fallbackFragment, end);
      }

      if (owner.mounted) {
        for (const record of nextRecords) flushMounts(record.owner);
        if (fallbackOwner) flushMounts(fallbackOwner);
      }
    });
  });

  return fragment;
}
