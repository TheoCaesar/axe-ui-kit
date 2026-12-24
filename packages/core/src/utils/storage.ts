/** `localStorage`, described by hand because the core has no DOM types. */
const getStorage = () =>
  (
    globalThis as unknown as {
      localStorage?: {
        getItem(key: string): string | null;
        setItem(key: string, value: string): void;
        removeItem(key: string): void;
      };
    }
  ).localStorage;

/** What the browser remembers under this name. Null on a server, and in a private window that refuses. */
export function readStorage(key: string | null | undefined): string | null {
  if (!key) return null;
  try {
    return getStorage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** Lets the browser remember something. `null` forgets it. Does nothing where that isn't allowed. */
export function writeStorage(key: string | null | undefined, value: string | null): void {
  if (!key) return;
  try {
    if (value === null) getStorage()?.removeItem(key);
    else getStorage()?.setItem(key, value);
  } catch {
    // Private windows may refuse. The choice then lasts until the page is closed.
  }
}
