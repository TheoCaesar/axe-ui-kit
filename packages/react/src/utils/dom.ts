/** Did this focus come from the keyboard? (jsdom can't tell, so tests count as yes.) */
export function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return true;
  }
}

/** Names a panel after its trigger, unless it has a name already. */
export function labelByTrigger(panel: Element, trigger: Element | null | undefined): void {
  if (panel.hasAttribute("aria-label") || panel.hasAttribute("aria-labelledby")) return;
  if (trigger?.id) panel.setAttribute("aria-labelledby", trigger.id);
}

/** Focuses `target` if, after the current update, focus ended up nowhere. */
export function repairFocus(target: HTMLElement | null | undefined): void {
  queueMicrotask(() => {
    const active = document.activeElement;
    const lost = !active || active === document.body || !active.isConnected;
    if (lost && target?.isConnected) target.focus({ preventScroll: true });
  });
}
