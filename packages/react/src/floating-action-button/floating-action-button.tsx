import {
  FAB_CLASS,
  FAB_ICON_PATH,
  attachFabActions,
  cx,
  getFabClassName,
  getMenuAttributes,
  getMenuClickFocus,
  getMenuIds,
  getMenuItemAttributes,
  getMenuTriggerAttributes,
  getMenuTriggerKeyFocus,
  type FloatingActionButtonOptions,
  type MenuInitialFocus,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useLatest } from "../utils/use-latest";

export interface FabAction {
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

export interface FloatingActionButtonProps
  extends FloatingActionButtonOptions, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color" | "children"> {
  /** What it does. On screen when `extended`, and always for screen readers. */
  label: string;
  /** Default: a plus. */
  icon?: ReactNode;
  /** More actions, which open when it is pressed. */
  actions?: readonly FabAction[];
  ref?: Ref<HTMLButtonElement>;
}

/** The main action of a screen, always in reach. With `actions` it opens more of them. */
export function FloatingActionButton({
  label,
  icon,
  actions,
  color,
  size,
  placement,
  position,
  extended = false,
  className,
  onClick,
  onKeyDown,
  ref,
  ...rest
}: FloatingActionButtonProps) {
  const [open, setOpen] = useState<{ focus: MenuInitialFocus } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const ids = getMenuIds(useId());
  const latest = useLatest(() => setOpen(null));

  useLayoutEffect(() => {
    if (!open || !menuRef.current || !buttonRef.current) return;
    return attachFabActions(menuRef.current, {
      id: ids.menu,
      doc: document,
      trigger: buttonRef.current,
      initialFocus: open.focus,
      onClose: () => latest.current(),
    });
  }, [open, ids.menu, latest]);

  return (
    <div
      className={cx(getFabClassName({ color, size, placement, position, extended }), className)}
      data-state={actions ? (open ? "open" : "closed") : undefined}
    >
      <button
        type="button"
        aria-label={extended ? undefined : label}
        title={extended ? undefined : label}
        {...rest}
        {...(actions && { id: ids.trigger, ...getMenuTriggerAttributes(open !== null, ids) })}
        ref={mergeRefs(buttonRef, ref)}
        className={`${FAB_CLASS}__button`}
        onClick={(event) => {
          onClick?.(event);
          if (!actions || event.defaultPrevented) return;
          setOpen(open ? null : { focus: getMenuClickFocus(event) });
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          const focus = actions && !event.defaultPrevented ? getMenuTriggerKeyFocus(event.key) : null;
          if (!focus) return;
          event.preventDefault();
          setOpen({ focus });
        }}
      >
        <span
          className={`${FAB_CLASS}__icon`}
          data-turn={actions && !icon ? "" : undefined}
          aria-hidden="true"
        >
          {icon ?? <PathIcon d={FAB_ICON_PATH} />}
        </span>
        {extended && label}
      </button>
      {actions && open && (
        <div
          ref={menuRef}
          {...getMenuAttributes(ids)}
          aria-labelledby={ids.trigger}
          className={`${FAB_CLASS}__actions`}
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              {...getMenuItemAttributes({ disabled: action.disabled })}
              className={`${FAB_CLASS}__action`}
              onClick={() => {
                if (action.disabled) return;
                setOpen(null);
                buttonRef.current?.focus();
                action.onClick?.();
              }}
            >
              {action.icon}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
