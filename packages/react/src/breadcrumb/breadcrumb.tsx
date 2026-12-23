import {
  BREADCRUMB_LABELS,
  BREADCRUMB_MORE_ICON_PATH,
  cx,
  getBreadcrumbClassName,
  getBreadcrumbItemKind,
  getBreadcrumbLinkAttributes,
  getBreadcrumbSeparator,
  splitBreadcrumb,
  type BreadcrumbCollapseMode,
  type BreadcrumbItemInput,
  type BreadcrumbLabels,
  type BreadcrumbOptions,
  type BreadcrumbSeparator,
} from "@nexa-ui/core";
import { useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode, type Ref } from "react";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { PathIcon } from "../utils/icon";

export interface BreadcrumbProps extends BreadcrumbOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** From the first page to the current one. */
  items: readonly BreadcrumbItemInput[];
  /** A name ("chevron", "slash", "arrow", "dot"), any other text, or an element. */
  separator?: BreadcrumbSeparator | (string & {}) | ReactNode;
  /** What the "…" does: open a menu with the hidden pages, or show them in place. */
  collapseMode?: BreadcrumbCollapseMode;
  /** An item was pressed. For a router: call `event.preventDefault()` and navigate yourself. */
  onItemClick?: (item: BreadcrumbItemInput, event: MouseEvent<HTMLElement>) => void;
  /** Draws the inside of an item. */
  renderLabel?: (item: BreadcrumbItemInput, current: boolean) => ReactNode;
  /** Texts, for translation. */
  labels?: Partial<BreadcrumbLabels>;
  ref?: Ref<HTMLElement>;
}

/**
 * The way back up from the current page.
 *
 *   <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Shoes", href: "/shoes" }, { label: "Runner" }]} />
 */
export function Breadcrumb({
  items,
  size,
  underline,
  overflow,
  maxItems,
  itemsBefore,
  itemsAfter,
  separator = "chevron",
  collapseMode = "menu",
  onItemClick,
  renderLabel,
  labels,
  className,
  ...rest
}: BreadcrumbProps) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const texts = { ...BREADCRUMB_LABELS, ...labels };
  const options = { size, underline, overflow, maxItems, itemsBefore, itemsAfter };
  const { before, hidden, after } = splitBreadcrumb(items, expanded ? { maxItems: 0 } : options);
  const last = items[items.length - 1];

  const sep = typeof separator === "string" ? getBreadcrumbSeparator(separator) : null;
  const divider = (
    <span className="nexa-breadcrumb__separator" aria-hidden="true">
      {sep ? sep.path ? <PathIcon d={sep.path} /> : sep.text : (separator as ReactNode)}
    </span>
  );

  const renderItem = (item: BreadcrumbItemInput, index: number) => {
    const current = item === last;
    const kind = getBreadcrumbItemKind(item, current);
    const attrs = getBreadcrumbLinkAttributes(item, current);
    const content = (
      <>
        {item.icon && <PathIcon d={item.icon} />}
        <span className={cx("nexa-breadcrumb__label", item.iconOnly && "nexa-breadcrumb__label--hidden")}>
          {renderLabel ? renderLabel(item, current) : item.label}
        </span>
      </>
    );
    const onClick = (event: MouseEvent<HTMLElement>) => onItemClick?.(item, event);
    return (
      <li key={`${index}-${item.label}`} className="nexa-breadcrumb__item">
        {kind === "link" ? (
          <a {...attrs} href={item.href} onClick={onClick}>
            {content}
          </a>
        ) : kind === "button" ? (
          <button {...attrs} type="button" onClick={onClick}>
            {content}
          </button>
        ) : (
          <span {...attrs}>{content}</span>
        )}
        {!current && divider}
      </li>
    );
  };

  const more = (
    <button
      type="button"
      className="nexa-breadcrumb__more"
      aria-label={texts.more}
      onClick={
        collapseMode === "expand"
          ? () => {
              setExpanded(true);
              // The button is gone after this; go on at the first item it hid.
              queueMicrotask(() => {
                const links = listRef.current?.querySelectorAll<HTMLElement>("a, button");
                links?.[before.length]?.focus();
              });
            }
          : undefined
      }
    >
      <PathIcon d={BREADCRUMB_MORE_ICON_PATH} />
    </button>
  );

  return (
    <nav aria-label={texts.nav} {...rest} className={cx(getBreadcrumbClassName(options), className)}>
      <ol ref={listRef} className="nexa-breadcrumb__list">
        {before.map(renderItem)}
        {hidden.length > 0 && (
          <li className="nexa-breadcrumb__item">
            {collapseMode === "expand" ? (
              more
            ) : (
              <Menu>
                <MenuTrigger asChild>{more}</MenuTrigger>
                <MenuContent size="sm">
                  {hidden.map((item, i) => (
                    <MenuItem
                      key={i}
                      href={item.disabled ? undefined : item.href}
                      disabled={item.disabled}
                      icon={item.icon && <PathIcon d={item.icon} />}
                      onClick={(event) => onItemClick?.(item, event)}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </MenuContent>
              </Menu>
            )}
            {divider}
          </li>
        )}
        {after.map((item, i) => renderItem(item, items.length - after.length + i))}
      </ol>
    </nav>
  );
}
