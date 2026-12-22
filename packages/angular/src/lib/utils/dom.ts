/** Did this focus come from the keyboard? (Where that can't be told, assume yes.) */
export function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/** Focuses `target` if focus ended up nowhere after the current update. */
export function repairFocus(doc: Document, target: HTMLElement | null | undefined): void {
  queueMicrotask(() => {
    const active = doc.activeElement;
    const lost = !active || active === doc.body || !active.isConnected;
    if (lost && target?.isConnected) target.focus({ preventScroll: true });
  });
}
