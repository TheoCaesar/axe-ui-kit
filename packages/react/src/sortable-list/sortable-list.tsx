import {
  SORTABLE_DOWN_ICON_PATH,
  SORTABLE_HANDLE_ICON_PATH,
  SORTABLE_LIST_LABELS,
  SORTABLE_REMOVE_ICON_PATH,
  SORTABLE_UP_ICON_PATH,
  VISUALLY_HIDDEN_CLASS,
  attachSortable,
  countSortableColumns,
  cx,
  getColumnsTemplate,
  getSortableDraft,
  getSortableKeyTarget,
  getSortableListClassName,
  moveItem,
  resolveOptions,
  type SortableDrag,
  type SortableItem,
  type SortableListLabels,
  type SortableListOptions,
  type SortableMove,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

const NONE: readonly never[] = [];

export interface SortableListProps<T extends SortableItem = SortableItem>
  extends SortableListOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** What is in the list, in order (controlled). */
  items?: readonly T[];
  defaultItems?: readonly T[];
  /** Something was moved or removed. Gets the whole list. */
  onItemsChange?: (items: readonly T[]) => void;
  /** Only what moved: handy for a server. */
  onMove?: (move: SortableMove) => void;
  onRemove?: (item: T) => void;
  /** Draws the inside of a row. Give every row a `label` too, for screen readers. */
  renderItem?: (item: T, index: number) => ReactNode;
  /** Shows 1, 2, 3 in front. */
  numbered?: boolean;
  /** A × at the end of every row. */
  removable?: boolean;
  /** Small arrows, for people who can't drag. */
  moveButtons?: boolean;
  /** With layout="grid": how many next to each other. Default: as many as fit. */
  columns?: number;
  labels?: Partial<SortableListLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A list that people can put in another order: with the mouse, a finger or the keyboard.
 *
 *   <SortableList aria-label="Songs" items={songs} onItemsChange={setSongs} />
 */
export function SortableList<T extends SortableItem = SortableItem>({
  items: itemsProp,
  defaultItems = NONE as readonly T[],
  onItemsChange,
  onMove,
  onRemove,
  renderItem,
  numbered = false,
  removable = false,
  moveButtons = false,
  columns,
  labels,
  size,
  layout = "list",
  handle = "start",
  variant,
  bordered,
  disabled = false,
  className,
  style,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  ...rest
}: SortableListProps<T>) {
  const options: SortableListOptions = { size, layout, handle, variant, bordered, disabled };
  const texts = resolveOptions(SORTABLE_LIST_LABELS, labels);
  const id = useId();
  const [items, setItems] = useControllableState({
    value: itemsProp,
    defaultValue: defaultItems,
    onChange: onItemsChange,
  });
  const [drag, setDragState] = useState<SortableDrag | null>(null);
  /** The same, but up to date between two renders: a mouse is faster than React. */
  const dragRef = useRef<SortableDrag | null>(null);
  const [status, setStatus] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(rootRef, ref), [ref]);
  /** What needs focus after the next render. */
  const refocus = useRef<string | null>(null);

  const draft = getSortableDraft(items, drag);
  const find = (value: string) => items.find((item) => item.value === value);
  const canDrag = (value: string) => !disabled && !!find(value) && !find(value)?.disabled;

  const setDrag = (next: SortableDrag | null) => {
    dragRef.current = next;
    setDragState(next);
  };
  const start = (value: string, keyboard: boolean) => {
    const from = items.findIndex((item) => item.value === value);
    if (from === -1 || !canDrag(value)) return;
    setDrag({ value, from, to: from, keyboard });
    setStatus(texts.picked(items[from]!.label, from + 1, items.length));
  };
  const move = (to: number) => {
    const now = dragRef.current;
    if (!now || now.to === to) return;
    if (now.keyboard) refocus.current = now.value;
    setDrag({ ...now, to });
    setStatus(texts.moved(find(now.value)?.label ?? "", to + 1, items.length));
  };
  const place = (value: string, from: number, to: number) => {
    setItems(moveItem(items, from, to));
    onMove?.({ value, from, to });
  };
  const end = (drop: boolean) => {
    const now = dragRef.current;
    if (!now) return;
    const { value, from, to, keyboard } = now;
    if (keyboard) refocus.current = value;
    setDrag(null);
    const label = find(value)?.label ?? "";
    setStatus(drop ? texts.dropped(label, to + 1, items.length) : texts.cancelled(label, from + 1));
    if (drop && from !== to) place(value, from, to);
  };

  const latest = useLatest({ options, canDrag, start, move, end });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return attachSortable(root, document, {
      getOptions: () => latest.current.options,
      canDrag: (value) => latest.current.canDrag(value),
      onStart: (value) => latest.current.start(value, false),
      onMove: (to) => latest.current.move(to),
      onEnd: (drop) => latest.current.end(drop),
    });
  }, [latest]);

  useLayoutEffect(() => {
    const value = refocus.current;
    refocus.current = null;
    if (value === null) return;
    const rows = Array.from(rootRef.current?.querySelectorAll<HTMLElement>("[data-sortable-item]") ?? []);
    const row = rows.find((element) => element.dataset.sortableItem === value);
    (row?.querySelector<HTMLElement>("[data-sortable-handle]") ?? row)?.focus();
  });

  const handleKeyDown = (event: KeyboardEvent, item: T) => {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const now = dragRef.current;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (now) end(true);
      else start(item.value, true);
      return;
    }
    if (!now?.keyboard) return;
    if (event.key === "Tab") {
      // Walking away is cancelling.
      end(false);
      refocus.current = null;
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      end(false);
      return;
    }
    const root = rootRef.current!;
    const to = getSortableKeyTarget(event.key, now.to, items.length, {
      layout,
      columns: layout === "grid" ? countSortableColumns(root) : 1,
      rtl: getComputedStyle(root).direction === "rtl",
    });
    if (to === null) return;
    event.preventDefault();
    move(to);
  };

  const step = (item: T, by: 1 | -1) => {
    const from = items.findIndex((one) => one.value === item.value);
    const to = from + by;
    if (to < 0 || to >= items.length) return;
    place(item.value, from, to);
    setStatus(texts.moved(item.label, to + 1, items.length));
  };
  const remove = (item: T, button: HTMLElement) => {
    // The next row gets the focus, or else the one before it.
    const buttons = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>(".nexa-sortable__remove") ?? [],
    );
    const at = buttons.indexOf(button);
    (buttons[at + 1] ?? buttons[at - 1] ?? rootRef.current)?.focus();
    setItems(items.filter((one) => one.value !== item.value));
    setStatus(texts.removed(item.label));
    onRemove?.(item);
  };

  const List = numbered ? "ol" : "ul";
  return (
    <div
      {...rest}
      ref={merged}
      tabIndex={rest.tabIndex ?? -1}
      className={cx(getSortableListClassName(options), className)}
      style={
        {
          "--nexa-sortable-columns": getColumnsTemplate(columns),
          outline: "none",
          ...style,
        } as CSSProperties
      }
    >
      {draft.length === 0 ? (
        <p className="nexa-sortable__empty">{texts.empty}</p>
      ) : (
        <List
          className="nexa-sortable__list"
          role="list"
          data-sortable-list=""
          aria-label={ariaLabel}
          aria-labelledby={labelledBy}
        >
          {draft.map((item, index) => {
            const movable = canDrag(item.value);
            const own = handle === "none" && movable;
            return (
              <li
                key={item.value}
                className="nexa-sortable__item"
                data-sortable-item={item.value}
                data-disabled={item.disabled ? "" : undefined}
                data-dragging={
                  drag?.value === item.value ? (drag.keyboard ? "keyboard" : "pointer") : undefined
                }
                {...(own && {
                  tabIndex: 0,
                  "aria-describedby": `${id}-help`,
                  onKeyDown: (event: KeyboardEvent) => handleKeyDown(event, item),
                })}
              >
                {handle !== "none" && (
                  <button
                    type="button"
                    className="nexa-sortable__handle"
                    data-sortable-handle=""
                    aria-label={texts.handle(item.label)}
                    aria-describedby={`${id}-help`}
                    disabled={!movable}
                    onKeyDown={(event) => handleKeyDown(event, item)}
                  >
                    <PathIcon d={SORTABLE_HANDLE_ICON_PATH} />
                  </button>
                )}
                {numbered && (
                  <span className="nexa-sortable__number" aria-hidden="true">
                    {index + 1}
                  </span>
                )}
                <div className="nexa-sortable__content">
                  {renderItem ? (
                    renderItem(item, index)
                  ) : (
                    <>
                      <span className="nexa-sortable__label">{item.label}</span>
                      {item.description && (
                        <span className="nexa-sortable__description">{item.description}</span>
                      )}
                    </>
                  )}
                </div>
                {moveButtons && movable && (
                  <span className="nexa-sortable__moves">
                    {([-1, 1] as const).map((by) => (
                      <button
                        key={by}
                        type="button"
                        className="nexa-sortable__move"
                        aria-label={(by === -1 ? texts.up : texts.down)(item.label)}
                        // Not `disabled`: the button would lose the focus at the end of the list.
                        aria-disabled={index + by < 0 || index + by >= draft.length || undefined}
                        onClick={() => step(item, by)}
                      >
                        <PathIcon d={by === -1 ? SORTABLE_UP_ICON_PATH : SORTABLE_DOWN_ICON_PATH} />
                      </button>
                    ))}
                  </span>
                )}
                {removable && !disabled && (
                  <button
                    type="button"
                    className="nexa-sortable__remove"
                    aria-label={texts.remove(item.label)}
                    onClick={(event) => remove(item, event.currentTarget)}
                  >
                    <PathIcon d={SORTABLE_REMOVE_ICON_PATH} />
                  </button>
                )}
              </li>
            );
          })}
        </List>
      )}
      <p id={`${id}-help`} className={VISUALLY_HIDDEN_CLASS}>
        {texts.instructions}
      </p>
      <div className={VISUALLY_HIDDEN_CLASS} role="status" aria-live="assertive">
        {status}
      </div>
    </div>
  );
}
