import { createOwner, disposeOwner, getOwner, runWithOwner } from "./owner.js";

const NO_DEFAULT = Symbol("flub-context-no-default");

/** An owner-tree context token created by `createContext()`. */
export interface Context<T> {
  readonly id: symbol;
  readonly defaultValue: T | typeof NO_DEFAULT;
}

/** Creates a typed context token with an optional fallback value. */
export function createContext<T = undefined>(): Context<T | undefined>;
export function createContext<T>(defaultValue: T): Context<T>;
export function createContext<T>(defaultValue?: T): Context<T | undefined> {
  return {
    id: Symbol("flub-context"),
    defaultValue:
      arguments.length === 0 ? NO_DEFAULT : (defaultValue as T | undefined),
  };
}

/** Runs children under a new owner that provides a context value. */
export function provide<T, R>(
  context: Context<T>,
  value: T,
  children: () => R,
): R {
  const parent = getOwner();
  if (!parent) {
    throw new Error(
      "provide() must be called inside mount(), component(), or createRoot().",
    );
  }

  const owner = createOwner(parent);
  owner.contexts.set(context.id, value);

  try {
    return runWithOwner(owner, children);
  } catch (error) {
    disposeOwner(owner);
    throw error;
  }
}

/** Reads the nearest value for a context from the active owner tree. */
export function useContext<T>(context: Context<T>): T {
  let owner = getOwner();
  if (!owner) {
    throw new Error(
      "useContext() must be called inside mount(), component(), createRoot(), or effect().",
    );
  }

  while (owner) {
    if (owner.contexts.has(context.id))
      return owner.contexts.get(context.id) as T;
    owner = owner.parent;
  }

  return (
    context.defaultValue === NO_DEFAULT ? undefined : context.defaultValue
  ) as T;
}
