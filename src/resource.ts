import { effect, signal, type Accessor } from "./reactive.js";
import { onCleanup } from "./owner.js";

/** Per-request context supplied to a resource fetcher. */
export interface ResourceContext {
  readonly signal: AbortSignal;
}

/** Initial resource configuration. */
export interface ResourceOptions<T> {
  readonly initialValue?: T;
}

/** Reactive state and controls for latest-request-wins asynchronous work. */
export interface Resource<T> {
  readonly value: Accessor<T | undefined>;
  readonly loading: Accessor<boolean>;
  readonly error: Accessor<unknown | undefined>;
  refetch(): void;
  mutate(value: T | undefined): void;
  dispose(): void;
}

/**
 * Tracks a source accessor and runs an abortable fetcher whenever it changes.
 * Superseded and disposed requests cannot commit their results.
 */
export function resource<S, T>(
  source: () => S,
  fetcher: (source: S, context: ResourceContext) => T | PromiseLike<T>,
  options: ResourceOptions<T> = {},
): Resource<T> {
  const currentValue = signal<T | undefined>(options.initialValue);
  const currentError = signal<unknown | undefined>(undefined);
  const hasError = signal(false);
  const loading = signal(false);
  const refetchVersion = signal(0);
  let requestVersion = 0;

  const dispose = effect(() => {
    const sourceValue = source();
    refetchVersion();
    const version = ++requestVersion;
    const controller = new AbortController();
    onCleanup(() => controller.abort());

    loading.set(true);
    hasError.set(false);
    currentError.set(undefined);

    Promise.resolve()
      .then(() => fetcher(sourceValue, { signal: controller.signal }))
      .then(
        (value) => {
          if (controller.signal.aborted || version !== requestVersion) return;
          currentValue.set(value);
          loading.set(false);
        },
        (error: unknown) => {
          if (controller.signal.aborted || version !== requestVersion) return;
          currentError.set(error);
          hasError.set(true);
          loading.set(false);
        },
      );
  });

  const value = (() => {
    const failed = hasError();
    const error = currentError();
    if (failed) throw error;
    return currentValue();
  }) as Accessor<T | undefined>;
  value.peek = () => {
    const failed = hasError.peek();
    const error = currentError.peek();
    if (failed) throw error;
    return currentValue.peek();
  };

  return {
    value,
    loading,
    error: currentError,
    refetch() {
      refetchVersion.update((version) => version + 1);
    },
    mutate(value: T | undefined) {
      hasError.set(false);
      currentError.set(undefined);
      currentValue.set(value);
    },
    dispose() {
      requestVersion += 1;
      dispose();
      loading.set(false);
    },
  };
}
