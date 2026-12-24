const host = globalThis as unknown as {
  matchMedia?: (query: string) => { readonly matches: boolean };
  requestAnimationFrame?: (callback: (time: number) => void) => number;
  cancelAnimationFrame?: (id: number) => void;
};

/** Does the user want less movement? */
export function prefersReducedMotion(): boolean {
  return host.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/** Runs once before the next paint. Returns the cancel function. Runs at once where there is no screen. */
export function nextFrame(callback: (time: number) => void): () => void {
  if (!host.requestAnimationFrame) {
    callback(0);
    return () => {};
  }
  const id = host.requestAnimationFrame(callback);
  return () => host.cancelAnimationFrame?.(id);
}
