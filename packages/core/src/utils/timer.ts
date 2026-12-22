/** The two timer functions, described by hand because the core has no DOM (or Node) types. */
const host = globalThis as unknown as {
  setTimeout(callback: () => void, ms: number): unknown;
  clearTimeout(id: unknown): void;
};

/** `setTimeout` that returns its own cancel function, so nobody has to keep timer ids. */
export function delay(callback: () => void, ms: number): () => void {
  const id = host.setTimeout(callback, ms);
  return () => host.clearTimeout(id);
}
