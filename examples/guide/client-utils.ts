import { mount, type Cleanup, type Component } from "flub.js";

export function listen<K extends keyof DocumentEventMap>(
  target: Document,
  type: K,
  listener: (event: DocumentEventMap[K]) => void,
): Cleanup;
export function listen<K extends keyof WindowEventMap>(
  target: Window,
  type: K,
  listener: (event: WindowEventMap[K]) => void,
): Cleanup;
export function listen(
  target: EventTarget,
  type: string,
  listener: EventListener,
): Cleanup;
export function listen(
  target: EventTarget,
  type: string,
  listener: EventListener,
): Cleanup {
  target.addEventListener(type, listener);
  return () => target.removeEventListener(type, listener);
}

export function replaceWithMount(
  target: Element,
  component: Component<void>,
): Cleanup {
  const fragment = document.createDocumentFragment();
  const dispose = mount(fragment, component);
  target.replaceWith(fragment);
  return dispose;
}
