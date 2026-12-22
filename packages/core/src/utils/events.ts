/**
 * Anything with event listeners (an HTMLElement, `document`), described by
 * hand because the core has no DOM types. `any`: each listener says itself
 * which parts of the event it uses.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listener = (event: any) => void;

export interface EventSource {
  addEventListener(type: string, listener: Listener, capture?: boolean): void;
  removeEventListener(type: string, listener: Listener, capture?: boolean): void;
}
