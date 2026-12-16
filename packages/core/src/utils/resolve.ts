/**
 * Fills in defaults, ignoring keys that are explicitly `undefined`.
 *
 * `{ ...defaults, ...options }` is not enough: frameworks often pass
 * `{ size: undefined }` for an unset prop, which would wipe out the default.
 */
export function resolveOptions<T extends object>(
  defaults: Required<T>,
  options: Partial<T> = {},
): Required<T> {
  const resolved = { ...defaults };
  for (const key of Object.keys(options) as Array<keyof T>) {
    const value = options[key];
    if (value !== undefined) {
      (resolved as T)[key] = value;
    }
  }
  return resolved;
}
