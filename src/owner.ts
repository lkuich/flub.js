/** Releases owned work. Cleanup functions are safe to call through their public owner API. */
export type Cleanup = () => void;
export type OwnerErrorHandler = (error: unknown, source: Owner) => void;
/** Receives scheduled errors that did not reach an `ErrorBoundary`. */
export type UnhandledErrorHandler = (error: unknown) => void;

export interface Owner {
  readonly parent: Owner | null;
  readonly children: Set<Owner>;
  readonly cleanups: Cleanup[];
  readonly mounts: Array<() => void | Cleanup>;
  readonly contexts: Map<symbol, unknown>;
  errorHandler: OwnerErrorHandler | null;
  disposed: boolean;
  mounted: boolean;
}

let activeOwner: Owner | null = null;
let unhandledErrorHandler: UnhandledErrorHandler = (error) => {
  queueMicrotask(() => {
    throw error;
  });
};

export function getOwner(): Owner | null {
  return activeOwner;
}

export function createOwner(parent: Owner | null = activeOwner): Owner {
  const owner: Owner = {
    parent,
    children: new Set(),
    cleanups: [],
    mounts: [],
    contexts: new Map(),
    errorHandler: null,
    disposed: false,
    mounted: false,
  };

  parent?.children.add(owner);
  return owner;
}

export function runWithOwner<T>(owner: Owner, callback: () => T): T {
  if (owner.disposed) {
    throw new Error("Cannot run work in a disposed flub owner.");
  }

  const previousOwner = activeOwner;
  activeOwner = owner;

  try {
    return callback();
  } finally {
    activeOwner = previousOwner;
  }
}

export function handleOwnerError(
  source: Owner,
  error: unknown,
  reportUnhandled = true,
): boolean {
  let owner: Owner | null = source;
  let currentError = error;

  while (owner) {
    const handler = owner.errorHandler;
    if (handler && !owner.disposed) {
      try {
        handler(currentError, source);
        return true;
      } catch (handlerError) {
        currentError = handlerError;
      }
    }
    owner = owner.parent;
  }

  if (!reportUnhandled) throw currentError;

  try {
    unhandledErrorHandler(currentError);
  } catch (handlerError) {
    queueMicrotask(() => {
      throw handlerError;
    });
  }
  return false;
}

/** Replaces the host-level unhandled error hook and returns a restore function. */
export function setUnhandledErrorHandler(
  handler: UnhandledErrorHandler,
): Cleanup {
  const previousHandler = unhandledErrorHandler;
  unhandledErrorHandler = handler;
  return () => {
    if (unhandledErrorHandler === handler)
      unhandledErrorHandler = previousHandler;
  };
}

export function addOwnerCleanup(
  owner: Owner | null,
  cleanup: Cleanup,
): boolean {
  if (!owner) return false;

  if (owner.disposed) {
    cleanup();
  } else {
    owner.cleanups.push(cleanup);
  }

  return true;
}

/** Registers work to run before an effect reruns or its current owner disposes. */
export function onCleanup(cleanup: Cleanup): void {
  if (!addOwnerCleanup(activeOwner, cleanup)) {
    throw new Error(
      "onCleanup() must be called inside mount(), component(), createRoot(), or effect().",
    );
  }
}

/** Runs after the current component owner is inserted; the callback may return cleanup. */
export function onMount(callback: () => void | Cleanup): void {
  const owner = activeOwner;
  if (!owner) {
    throw new Error(
      "onMount() must be called inside mount(), component(), or createRoot().",
    );
  }

  if (owner.disposed) return;

  if (owner.mounted) {
    queueMicrotask(() => {
      if (owner.disposed) return;
      try {
        const cleanup = runWithOwner(owner, callback);
        if (typeof cleanup === "function") addOwnerCleanup(owner, cleanup);
      } catch (error) {
        handleOwnerError(owner, error);
      }
    });
  } else {
    owner.mounts.push(callback);
  }
}

export function flushMounts(owner: Owner): void {
  if (owner.disposed || owner.mounted) return;

  for (const child of owner.children) flushMounts(child);

  owner.mounted = true;
  const callbacks = owner.mounts.splice(0);
  for (const callback of callbacks) {
    if (owner.disposed) return;
    try {
      const cleanup = runWithOwner(owner, callback);
      if (typeof cleanup === "function") addOwnerCleanup(owner, cleanup);
    } catch (error) {
      handleOwnerError(owner, error, false);
      return;
    }
  }
}

export function disposeOwner(owner: Owner): void {
  if (owner.disposed) return;
  owner.disposed = true;
  const errors: unknown[] = [];

  for (const child of [...owner.children].reverse()) {
    try {
      disposeOwner(child);
    } catch (error) {
      errors.push(error);
    }
  }
  owner.children.clear();

  for (const cleanup of owner.cleanups.splice(0).reverse()) {
    try {
      cleanup();
    } catch (error) {
      errors.push(error);
    }
  }
  owner.mounts.length = 0;
  owner.parent?.children.delete(owner);

  if (errors.length === 1) throw errors[0];
  if (errors.length > 1)
    throw new AggregateError(errors, "Multiple flub cleanups failed.");
}

/** Creates a standalone ownership scope and supplies its disposal function. */
export function createRoot<T>(callback: (dispose: Cleanup) => T): T {
  const owner = createOwner();
  const dispose = (): void => disposeOwner(owner);

  try {
    return runWithOwner(owner, () => callback(dispose));
  } catch (error) {
    dispose();
    throw error;
  }
}
