let counter = 0;

/**
 * Returns a unique id such as "nexa-input-3", used to link elements with
 * aria-labelledby / aria-describedby / aria-controls.
 *
 * React wrappers prefer React's own `useId()` (stable during server rendering);
 * Angular wrappers use this.
 */
export function createId(prefix = "nexa"): string {
  counter += 1;
  return `${prefix}-${counter}`;
}
