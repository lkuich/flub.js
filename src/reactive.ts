import {
  addOwnerCleanup,
  createOwner,
  disposeOwner,
  getOwner,
  handleOwnerError,
  runWithOwner,
  type Cleanup,
  type Owner,
} from "./owner.js";
import { isStaticRendering } from "./platform.js";

interface Dependency {
  readonly observers: Set<Computation>;
}

interface Computation {
  readonly dependencies: Set<Dependency>;
  disposed: boolean;
  notify(): void;
}

interface EffectComputation extends Computation {
  readonly owner: Owner;
  readonly callback: () => void;
  runOwner: Owner | null;
}

/** A tracked value reader. Use `peek()` to read without subscribing. */
export interface Accessor<T> {
  (): T;
  peek(): T;
}

/** A writable accessor with direct and functional update methods. */
export interface Signal<T> extends Accessor<T> {
  set(value: T): T;
  update(updater: (value: T) => T): T;
}

let activeComputation: Computation | null = null;
let batchDepth = 0;
let flushScheduled = false;
let flushing = false;
const effectQueue = new Set<EffectComputation>();

function track(dependency: Dependency): void {
  if (!activeComputation || activeComputation.disposed) return;
  dependency.observers.add(activeComputation);
  activeComputation.dependencies.add(dependency);
}

function clearDependencies(computation: Computation): void {
  for (const dependency of computation.dependencies)
    dependency.observers.delete(computation);
  computation.dependencies.clear();
}

function notify(dependency: Dependency): void {
  for (const observer of [...dependency.observers]) observer.notify();
}

function scheduleFlush(): void {
  if (batchDepth > 0 || flushScheduled || flushing || effectQueue.size === 0)
    return;
  flushScheduled = true;
  queueMicrotask(flushEffects);
}

function executeEffect(effect: EffectComputation): void {
  if (effect.disposed || effect.owner.disposed) return;

  if (effect.runOwner) disposeOwner(effect.runOwner);
  clearDependencies(effect);
  effect.runOwner = createOwner(effect.owner);

  const previousComputation = activeComputation;
  activeComputation = effect;

  try {
    runWithOwner(effect.runOwner, effect.callback);
  } finally {
    activeComputation = previousComputation;
  }
}

/** Immediately runs all queued effects. Most application code should use `nextTick()`. */
export function flushEffects(): void {
  if (flushing) return;

  flushScheduled = false;
  flushing = true;
  const executions = new Map<EffectComputation, number>();

  try {
    while (effectQueue.size > 0) {
      const queued = [...effectQueue];
      effectQueue.clear();

      for (const effect of queued) {
        const count = (executions.get(effect) ?? 0) + 1;
        executions.set(effect, count);
        if (count > 100) {
          try {
            disposeOwner(effect.owner);
          } catch (error) {
            handleOwnerError(effect.owner.parent ?? effect.owner, error);
          }
          handleOwnerError(
            effect.owner.parent ?? effect.owner,
            new Error("A flub effect exceeded 100 executions in one flush."),
          );
          continue;
        }

        try {
          executeEffect(effect);
        } catch (error) {
          handleOwnerError(effect.owner, error);
        }
      }
    }
  } finally {
    flushing = false;
    if (effectQueue.size > 0) scheduleFlush();
  }
}

/** Creates fine-grained writable state using `Object.is` change detection. */
export function signal<T>(initialValue: T): Signal<T> {
  let value = initialValue;
  const dependency: Dependency = { observers: new Set() };

  const read = (() => {
    track(dependency);
    return value;
  }) as Signal<T>;

  read.peek = () => value;
  read.set = (nextValue: T) => {
    if (Object.is(value, nextValue)) return value;
    value = nextValue;
    notify(dependency);
    scheduleFlush();
    return value;
  };
  read.update = (updater: (currentValue: T) => T) => read.set(updater(value));

  return read;
}

/** Runs owned side-effect work now and again when its signal dependencies change. */
export function effect(callback: () => void): Cleanup {
  if (isStaticRendering()) return () => undefined;

  const owner = createOwner(getOwner());
  const computation: EffectComputation = {
    owner,
    callback,
    runOwner: null,
    dependencies: new Set(),
    disposed: false,
    notify() {
      if (this.disposed || this.owner.disposed) return;
      effectQueue.add(this);
      scheduleFlush();
    },
  };

  addOwnerCleanup(owner, () => {
    computation.disposed = true;
    effectQueue.delete(computation);
    clearDependencies(computation);
    computation.runOwner = null;
  });

  try {
    executeEffect(computation);
  } catch (error) {
    disposeOwner(owner);
    throw error;
  }

  return () => disposeOwner(owner);
}

/** Creates a lazy, cached accessor derived from other reactive values. */
export function computed<T>(calculate: () => T): Accessor<T> {
  const owner = createOwner(getOwner());
  const output: Dependency = { observers: new Set() };
  let value: T;
  let dirty = true;
  let evaluating = false;

  const computation: Computation = {
    dependencies: new Set(),
    disposed: false,
    notify() {
      if (this.disposed || dirty) return;
      dirty = true;
      notify(output);
      scheduleFlush();
    },
  };

  addOwnerCleanup(owner, () => {
    computation.disposed = true;
    clearDependencies(computation);
    output.observers.clear();
  });

  const evaluate = (): T => {
    if (!dirty) return value;
    if (evaluating)
      throw new Error("A flub computed value cannot depend on itself.");

    clearDependencies(computation);
    const previousComputation = activeComputation;
    activeComputation = computation;
    evaluating = true;

    try {
      value = runWithOwner(owner, calculate);
      dirty = false;
      return value;
    } finally {
      evaluating = false;
      activeComputation = previousComputation;
    }
  };

  const read = (() => {
    track(output);
    return evaluate();
  }) as Accessor<T>;
  read.peek = () => untrack(evaluate);
  return read;
}

/** Defers effect flushing until a group of signal writes completes. */
export function batch<T>(callback: () => T): T {
  batchDepth += 1;
  try {
    return callback();
  } finally {
    batchDepth -= 1;
    if (batchDepth === 0) scheduleFlush();
  }
}

/** Executes a callback without recording reactive dependencies. */
export function untrack<T>(callback: () => T): T {
  const previousComputation = activeComputation;
  activeComputation = null;
  try {
    return callback();
  } finally {
    activeComputation = previousComputation;
  }
}

/** Resolves after effects queued in the current turn have flushed. */
export function nextTick(): Promise<void> {
  return Promise.resolve().then(() => {
    if (effectQueue.size > 0) flushEffects();
  });
}
