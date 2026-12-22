import { useCallback, useState } from "react";

/** Counts mounted children of one kind (title, description), so ARIA ids only point at real elements. */
export function useRegistry(): [boolean, () => () => void] {
  const [count, setCount] = useState(0);
  const register = useCallback(() => {
    setCount((c) => c + 1);
    return () => setCount((c) => c - 1);
  }, []);
  return [count > 0, register];
}
