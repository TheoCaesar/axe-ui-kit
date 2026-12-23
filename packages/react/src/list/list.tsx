import {
  LIST_CHEVRON_ICON_PATH,
  cx,
  getListClassName,
  getListGroupClassName,
  getListGroupIds,
  getListItemClassName,
  type ListOptions,
} from "@nexa-ui/core";
import { useId, type HTMLAttributes, type MouseEventHandler, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface ListProps extends ListOptions, HTMLAttributes<HTMLUListElement | HTMLOListElement> {
  /** The order matters: makes it an `<ol>`, with numbers. */
  ordered?: boolean;
  ref?: Ref<HTMLUListElement | HTMLOListElement>;
}

/**
 * Rows of text, with room for icons, a second line and buttons.
 *
 *   <List variant="outline" divided>
 *     <ListItem start={<Avatar name="Ada Lovelace" />} description="Admin" end="2 min ago">
 *       Ada Lovelace
 *     </ListItem>
 *     <ListItem onClick={open} selected>Can be pressed</ListItem>
 *   </List>
 */
export function List({
  variant,
  size,
  divided,
  marker,
  ordered = false,
  className,
  ref,
  ...rest
}: ListProps) {
  const props = {
    role: "list",
    ...rest,
    className: cx(getListClassName({ variant, size, divided, marker }, ordered), className),
  };
  return ordered ? (
    <ol {...props} ref={ref as Ref<HTMLOListElement>} />
  ) : (
    <ul {...props} ref={ref as Ref<HTMLUListElement>} />
  );
}

export interface ListItemProps extends Omit<HTMLAttributes<HTMLLIElement>, "onClick"> {
  /** Before the text: an icon, avatar or picture. */
  start?: ReactNode;
  /** Second line. */
  description?: ReactNode;
  /** After the text, as part of the row: a date or a badge. */
  end?: ReactNode;
  /** Buttons at the end. They work apart from the row. */
  action?: ReactNode;
  /** Makes the row a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Makes the row a link. */
  href?: string;
  /** Marks the current row, also for screen readers. */
  selected?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLLIElement>;
}

/** One row. Its children are the first line. */
export function ListItem({
  start,
  description,
  end,
  action,
  onClick,
  href,
  selected = false,
  disabled = false,
  className,
  children,
  ...rest
}: ListItemProps) {
  const interactive = onClick != null || href != null;
  const main = {
    className: "nexa-list__main",
    "aria-current": selected ? ("true" as const) : undefined,
    children: (
      <>
        {start != null && <span className="nexa-list__start">{start}</span>}
        <span className="nexa-list__text">
          <span className="nexa-list__title">{children}</span>
          {description != null && <span className="nexa-list__description">{description}</span>}
        </span>
        {end != null && <span className="nexa-list__end">{end}</span>}
      </>
    ),
  };
  return (
    <li {...rest} className={cx(getListItemClassName({ interactive, selected, disabled }), className)}>
      {href != null ? (
        <a
          {...main}
          // A link has no `disabled`. Without an address it can't be followed or focused.
          href={disabled ? undefined : href}
          aria-disabled={disabled || undefined}
          role={disabled ? "link" : undefined}
          onClick={disabled ? undefined : onClick}
        />
      ) : interactive ? (
        <button {...main} type="button" disabled={disabled} onClick={onClick} />
      ) : (
        <div {...main} />
      )}
      {action != null && <div className="nexa-list__action">{action}</div>}
    </li>
  );
}

export interface ListGroupProps extends HTMLAttributes<HTMLLIElement> {
  /** The heading above the rows. */
  label: ReactNode;
  /** The heading opens and closes the rows. */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  ref?: Ref<HTMLLIElement>;
}

/** Rows under a heading, which can be closed. */
export function ListGroup({
  label,
  collapsible = false,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  children,
  ...rest
}: ListGroupProps) {
  const [openState, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const open = !collapsible || openState;
  const ids = getListGroupIds(useId());
  return (
    <li {...rest} className={cx(getListGroupClassName(open, collapsible), className)}>
      {collapsible ? (
        <button
          type="button"
          className="nexa-list__heading"
          aria-expanded={open}
          aria-controls={ids.list}
          onClick={() => setOpen(!open)}
        >
          <span className="nexa-list__heading-text" id={ids.heading}>
            {label}
          </span>
          <span className="nexa-list__chevron">
            <PathIcon d={LIST_CHEVRON_ICON_PATH} />
          </span>
        </button>
      ) : (
        <div className="nexa-list__heading">
          <span className="nexa-list__heading-text" id={ids.heading}>
            {label}
          </span>
        </div>
      )}
      <ul className="nexa-list__sub" role="list" id={ids.list} aria-labelledby={ids.heading} hidden={!open}>
        {children}
      </ul>
    </li>
  );
}
