import {
  ACCORDION_CHEVRON_ICON_PATH,
  COLLAPSIBLE_CLASS,
  cx,
  getCollapsibleClassName,
  getCollapsibleTriggerAttributes,
  type CollapsibleOptions,
} from "@nexa-ui/core";
import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface CollapsibleProps extends CollapsibleOptions, HTMLAttributes<HTMLDivElement> {
  /** The text of the button. */
  label: ReactNode;
  /** Another text while it is open, such as "Hide details". */
  openLabel?: ReactNode;
  /** Before the text. */
  icon?: ReactNode;
  /** A second line below the text. */
  description?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /** What it shows and hides. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** One button that shows and hides what is below it. */
export function Collapsible({
  label,
  openLabel,
  icon,
  description,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  variant,
  size,
  chevronPosition = "end",
  inline,
  bordered,
  className,
  children,
  ...rest
}: CollapsibleProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const panelId = useId();
  return (
    <div
      {...rest}
      data-state={open ? "open" : "closed"}
      className={cx(getCollapsibleClassName({ variant, size, chevronPosition, inline, bordered }), className)}
    >
      <button
        {...getCollapsibleTriggerAttributes(open, panelId)}
        className={`${COLLAPSIBLE_CLASS}__trigger`}
        disabled={disabled}
        onClick={() => setOpen(!open)}
      >
        {icon && (
          <span className={`${COLLAPSIBLE_CLASS}__icon`} aria-hidden="true">
            {icon}
          </span>
        )}
        <span className={`${COLLAPSIBLE_CLASS}__text`}>
          {open ? (openLabel ?? label) : label}
          {description && <span className={`${COLLAPSIBLE_CLASS}__description`}>{description}</span>}
        </span>
        {chevronPosition !== "none" && (
          <span className={`${COLLAPSIBLE_CLASS}__chevron`} aria-hidden="true">
            <PathIcon d={ACCORDION_CHEVRON_ICON_PATH} />
          </span>
        )}
      </button>
      <div id={panelId} className={`${COLLAPSIBLE_CLASS}__panel`} inert={!open}>
        <div className={`${COLLAPSIBLE_CLASS}__clip`}>
          <div className={`${COLLAPSIBLE_CLASS}__content`}>{children}</div>
        </div>
      </div>
    </div>
  );
}
