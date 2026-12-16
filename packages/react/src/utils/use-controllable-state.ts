import { useCallback, useState } from "react";

export interface ControllableStateOptions<T> {
  /** Controlled value. When it is not `undefined`, the parent owns the state. */
  value: T | undefined;
  /** Starting value for uncontrolled use. */
  defaultValue: T;
  /** Called with every new value, in both modes. */
  onChange?: (value: T) => void;
}

/**
 * State that works both "controlled" and "uncontrolled", like React's own <input>:
 *
 *   <Tabs value={tab} onValueChange={setTab} />   controlled: the parent keeps the state
 *   <Tabs defaultValue="a" />                     uncontrolled: the component keeps it
 *
 * Every component in the kit uses this, so they all behave the same way.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: ControllableStateOptions<T>): [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  const setValue = useCallback(
    (next: T) => {
      if (Object.is(next, current)) return;
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [current, isControlled, onChange],
  );

  return [current, setValue];
}
