/** Keyboard shortcuts written as text: "mod+k", "shift+alt+p", "/". "mod" is ⌘ on a Mac and Ctrl elsewhere. */

export interface ShortcutEvent {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
}

/** Is this an Apple device? Then "mod" is the ⌘ key. */
export function isApplePlatform(): boolean {
  const { navigator } = globalThis as { navigator?: { platform?: string; userAgent?: string } };
  return /mac|iphone|ipad|ipod/i.test(navigator?.platform || navigator?.userAgent || "");
}

const split = (shortcut: string) =>
  shortcut
    .toLowerCase()
    // "+" itself is a key too: "mod++".
    .split(/\+(?!$)/)
    .map((part) => part.trim())
    .filter(Boolean);

const MODIFIERS = ["mod", "ctrl", "meta", "shift", "alt"];

/** Does this key press match? Extra modifiers don't: "mod+k" is not Ctrl+Shift+K. */
export function matchesShortcut(event: ShortcutEvent, shortcut: string, apple = isApplePlatform()): boolean {
  const parts = split(shortcut);
  const key = parts.find((part) => !MODIFIERS.includes(part));
  // A browser can fill in a form without telling which key it was.
  if (!key || !event.key) return false;
  const has = (name: string) => parts.includes(name);
  const letter = /^[a-z0-9]$/.test(key);
  return (
    event.key.toLowerCase() === (key === "space" ? " " : key === "esc" ? "escape" : key) &&
    event.ctrlKey === (has("ctrl") || (has("mod") && !apple)) &&
    event.metaKey === (has("meta") || (has("mod") && apple)) &&
    event.altKey === has("alt") &&
    // Signs such as "?" need Shift on some keyboards and not on others.
    (event.shiftKey === has("shift") || (!letter && !has("shift") && key.length === 1))
  );
}

const APPLE: Record<string, string> = { mod: "⌘", meta: "⌘", ctrl: "⌃", alt: "⌥", shift: "⇧" };
const OTHER: Record<string, string> = { mod: "Ctrl", meta: "Win", ctrl: "Ctrl", alt: "Alt", shift: "Shift" };
const NAMES: Record<string, string> = {
  enter: "↵",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  escape: "Esc",
  esc: "Esc",
  space: "Space",
};

/** The keys to show, one per <kbd>: ["Ctrl", "K"], or ["⌘", "K"] on a Mac. */
export function formatShortcut(shortcut: string, apple = false): string[] {
  return split(shortcut).map(
    (part) => (apple ? APPLE : OTHER)[part] ?? NAMES[part] ?? part.charAt(0).toUpperCase() + part.slice(1),
  );
}
