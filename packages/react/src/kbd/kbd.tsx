import {
  KBD_CLASS,
  cx,
  formatShortcut,
  getKbdClassName,
  isApplePlatform,
  type KbdOptions,
} from "@nexa-ui/core";
import { useSyncExternalStore, type HTMLAttributes, type Ref } from "react";

export interface KbdProps extends KbdOptions, HTMLAttributes<HTMLSpanElement> {
  /** A shortcut such as "mod+k": ⌘ K on a Mac, Ctrl K elsewhere. Or write one key as children. */
  keys?: string;
  ref?: Ref<HTMLSpanElement>;
}
const noSubscription = () => () => {};

/** A key of the keyboard, or keys that are pressed together. */
export function Kbd({ keys, size, variant, bordered, className, children, ...rest }: KbdProps) {
  // The server doesn't know the computer yet.
  const apple = useSyncExternalStore(noSubscription, isApplePlatform, () => false);
  return (
    <span {...rest} className={cx(getKbdClassName({ size, variant, bordered }), className)}>
      {keys ? (
        formatShortcut(keys, apple).map((key, i) => (
          <kbd key={i} className={`${KBD_CLASS}__key`}>
            {key}
          </kbd>
        ))
      ) : (
        <kbd className={`${KBD_CLASS}__key`}>{children}</kbd>
      )}
    </span>
  );
}
