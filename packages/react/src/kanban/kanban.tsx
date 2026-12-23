import {
  KANBAN_ADD_ICON_PATH,
  KANBAN_GRIP_ICON_PATH,
  KANBAN_LABELS,
  attachKanban,
  canDragKanban,
  cx,
  describeKanbanDrag,
  getKanbanClassName,
  getKanbanDraft,
  getKanbanFocusTarget,
  getKanbanKeyTarget,
  getKanbanLabelClassName,
  getKanbanLimitState,
  getKanbanTabStop,
  moveKanbanDrag,
  startKanbanDrag,
  type KanbanCanDrop,
  type KanbanCardInput,
  type KanbanColumnInput,
  type KanbanDrag,
  type KanbanKind,
  type KanbanLabels,
  type KanbanMove,
  type KanbanOptions,
  type KanbanPosition,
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

const NONE: readonly KanbanColumnInput[] = [];

export interface KanbanProps extends KanbanOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The columns with their cards (controlled). */
  columns?: readonly KanbanColumnInput[];
  defaultColumns?: readonly KanbanColumnInput[];
  /** Something was dropped in another place. Gets all columns, as they are now. */
  onColumnsChange?: (columns: readonly KanbanColumnInput[]) => void;
  /** The same moment, but only what moved: handy for a server. */
  onMove?: (move: KanbanMove) => void;
  /** Your own rule: may this card go into that column? */
  canDrop?: KanbanCanDrop;
  /** A card was clicked, or Enter was pressed on it. */
  onCardPress?: (card: KanbanCardInput, column: KanbanColumnInput) => void;
  /** Adds an "Add card" button below every column. */
  onAddCard?: (column: KanbanColumnInput) => void;
  /** Draws the inside of a card. */
  renderCard?: (card: KanbanCardInput, column: KanbanColumnInput) => ReactNode;
  /** Something at the end of a column's header, such as a menu. */
  renderColumnActions?: (column: KanbanColumnInput) => ReactNode;
  columnWidth?: number | string;
  /** Height of the board. Long columns then scroll by themselves. */
  height?: number | string;
  /** Texts, for translation. */
  labels?: Partial<KanbanLabels>;
  ref?: Ref<HTMLDivElement>;
}

const toLength = (value: number | string | undefined) => (typeof value === "number" ? `${value}px` : value);

/**
 * Columns with cards that you drag from one to the other. Name it with `aria-label`.
 *
 *   <Kanban aria-label="Tasks" columns={columns} onColumnsChange={setColumns} />
 */
export function Kanban({
  size,
  variant,
  reorderColumns,
  enforceLimits,
  readOnly,
  columns: columnsProp,
  defaultColumns = NONE,
  onColumnsChange,
  onMove,
  canDrop,
  onCardPress,
  onAddCard,
  renderCard,
  renderColumnActions,
  columnWidth,
  height,
  labels,
  className,
  style,
  ref,
  ...rest
}: KanbanProps) {
  const options: KanbanOptions = { size, variant, reorderColumns, enforceLimits, readOnly };
  const rules = { enforceLimits, canDrop };
  const texts = { ...KANBAN_LABELS, ...labels };
  const id = useId();
  const [columns, setColumns] = useControllableState({
    value: columnsProp,
    defaultValue: defaultColumns,
    onChange: onColumnsChange,
  });
  const [drag, setDragState] = useState<KanbanDrag | null>(null);
  /** The same, but up to date between two renders: a mouse is faster than React. */
  const dragRef = useRef<KanbanDrag | null>(null);
  const [status, setStatus] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(boardRef, ref), [ref]);
  /** What needs focus after the next render: a card in another column is a new element. */
  const refocus = useRef<{ kind: KanbanKind; value: string } | null>(null);

  const draft = getKanbanDraft(columns, drag);
  const tabStop = getKanbanTabStop(draft, active);
  const isRtl = () => !!boardRef.current && getComputedStyle(boardRef.current).direction === "rtl";

  const setDrag = (next: KanbanDrag | null) => {
    dragRef.current = next;
    setDragState(next);
  };
  const canDrag = (kind: KanbanKind, value: string) => canDragKanban(columns, kind, value, options);
  const start = (kind: KanbanKind, value: string, keyboard: boolean) => {
    const next = canDrag(kind, value) ? startKanbanDrag(columns, kind, value, keyboard) : null;
    if (!next) return;
    setDrag(next);
    if (kind === "card") setActive(value);
    setStatus(texts.picked(describeKanbanDrag(columns, next)));
  };
  const move = (to: KanbanPosition) => {
    const now = dragRef.current;
    if (!now) return;
    const next = moveKanbanDrag(columns, now, to, rules);
    if (next === now) return;
    if (next.keyboard) refocus.current = next;
    if (next.to !== now.to) setStatus(texts.moved(describeKanbanDrag(columns, next)));
    setDrag(next);
  };
  const end = (drop: boolean) => {
    const now = dragRef.current;
    if (!now) return;
    const { kind, value, from, to } = now;
    if (now.keyboard) refocus.current = now;
    setDrag(null);
    setStatus(
      drop
        ? texts.dropped(describeKanbanDrag(columns, now))
        : texts.cancelled(describeKanbanDrag(columns, now, from)),
    );
    if (!drop || (from.column === to.column && from.index === to.index)) return;
    setColumns(getKanbanDraft(columns, now));
    onMove?.({ kind, value, from, to });
  };

  const latest = useLatest({ canDrag, start, move, end });
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    return attachKanban(board, document, {
      canDrag: (kind, value) => latest.current.canDrag(kind, value),
      onStart: (kind, value) => latest.current.start(kind, value, false),
      onMove: (to) => latest.current.move(to),
      onEnd: (drop) => latest.current.end(drop),
      isRtl: () => getComputedStyle(board).direction === "rtl",
    });
  }, [latest]);

  const focusCard = (value: string) => {
    const cards = Array.from(boardRef.current?.querySelectorAll<HTMLElement>("[data-kanban-card]") ?? []);
    cards.find((card) => card.dataset.kanbanCard === value)?.focus();
  };
  useLayoutEffect(() => {
    const target = refocus.current;
    refocus.current = null;
    if (!target) return;
    if (target.kind === "card") {
      focusCard(target.value);
      return;
    }
    const all = Array.from(boardRef.current?.querySelectorAll<HTMLElement>("[data-kanban-column]") ?? []);
    const column = all.find((element) => element.dataset.kanbanColumn === target.value);
    column?.querySelector<HTMLElement>("[data-kanban-grip]")?.focus();
  });

  /** Keys while something is picked up with the keyboard. True when the key was for that. */
  const handleDragKey = (event: KeyboardEvent) => {
    const now = dragRef.current;
    if (!now?.keyboard) return false;
    if (event.key === "Tab") {
      // Walking away is cancelling.
      end(false);
      refocus.current = null;
      return true;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      end(false);
    } else {
      const to = getKanbanKeyTarget(columns, now, event.key, rules, isRtl());
      if (to) move(to);
      else if (!event.key.startsWith("Arrow") && event.key !== "Home" && event.key !== "End") return false;
    }
    event.preventDefault();
    return true;
  };

  const handleCardKey = (event: KeyboardEvent, card: KanbanCardInput, column: KanbanColumnInput) => {
    // A field in your own card keeps its keys.
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    if (handleDragKey(event)) return;
    const isSpace = event.key === " ";
    if (isSpace || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (dragRef.current) end(true);
      else if (!isSpace && onCardPress) onCardPress(card, column);
      else start("card", card.value, true);
      return;
    }
    const next = getKanbanFocusTarget(columns, card.value, event.key, isRtl());
    if (next === null) return;
    event.preventDefault();
    focusCard(next);
  };

  const variables = {
    "--nexa-kanban-column-width": toLength(columnWidth),
    "--nexa-kanban-height": toLength(height),
  } as CSSProperties;
  const dragState = (kind: KanbanKind, value: string) =>
    drag?.kind === kind && drag.value === value ? (drag.keyboard ? "keyboard" : "pointer") : undefined;

  return (
    <div
      role="group"
      {...rest}
      ref={merged}
      className={cx(getKanbanClassName(options), className)}
      style={{ ...variables, ...style }}
    >
      {draft.map((column) => {
        const titleId = `${id}-${column.value}`;
        const movable = canDrag("column", column.value);
        return (
          <section
            key={column.value}
            className="nexa-kanban__column"
            aria-labelledby={titleId}
            data-kanban-column={column.value}
            data-dragging={dragState("column", column.value)}
            data-refused={drag?.refused === column.value ? "" : undefined}
          >
            <header
              className="nexa-kanban__header"
              data-kanban-header=""
              data-movable={movable ? "" : undefined}
            >
              {movable && (
                <button
                  type="button"
                  className="nexa-kanban__grip"
                  data-kanban-grip=""
                  aria-label={texts.moveColumn(column.title)}
                  aria-describedby={`${id}-help`}
                  onKeyDown={handleDragKey}
                  onClick={(event) => {
                    // Enter and Space also click, without a mouse button.
                    if (event.detail !== 0) return;
                    if (dragRef.current) end(true);
                    else start("column", column.value, true);
                  }}
                >
                  <PathIcon d={KANBAN_GRIP_ICON_PATH} />
                </button>
              )}
              {column.color && (
                <span className={`nexa-kanban__dot nexa-kanban__dot--${column.color}`} aria-hidden="true" />
              )}
              <h3 className="nexa-kanban__title" id={titleId}>
                {column.title}
              </h3>
              <span
                className="nexa-kanban__count"
                data-limit={getKanbanLimitState(column)}
                aria-hidden="true"
              >
                {column.cards.length}
                {column.limit !== undefined && ` / ${column.limit}`}
              </span>
              <span className="nexa-kanban__hidden">{texts.count(column.cards.length, column.limit)}</span>
              {renderColumnActions && (
                <div className="nexa-kanban__actions">{renderColumnActions(column)}</div>
              )}
            </header>
            <ul className="nexa-kanban__cards" data-kanban-list="" aria-labelledby={titleId}>
              {column.cards.map((card) => {
                const canMove = canDrag("card", card.value);
                const usable = canMove || !!onCardPress;
                return (
                  <li key={card.value}>
                    <div
                      className="nexa-kanban__card"
                      data-kanban-card={card.value}
                      data-movable={canMove ? "" : undefined}
                      data-pressable={onCardPress ? "" : undefined}
                      data-dragging={dragState("card", card.value)}
                      // Your own card can have buttons, and those can't be inside a button.
                      role={usable ? (renderCard ? "group" : "button") : undefined}
                      aria-label={usable && renderCard ? card.title : undefined}
                      aria-roledescription={canMove ? texts.cardRole : undefined}
                      aria-describedby={canMove ? `${id}-help` : undefined}
                      tabIndex={!usable ? undefined : card.value === tabStop ? 0 : -1}
                      onFocus={() => setActive(card.value)}
                      onKeyDown={(event) => handleCardKey(event, card, column)}
                      onClick={(event) => {
                        const control = (event.target as Element).closest(
                          "a, button, input, select, textarea",
                        );
                        if (!control) onCardPress?.(card, column);
                      }}
                    >
                      {renderCard ? (
                        renderCard(card, column)
                      ) : (
                        <>
                          <span className="nexa-kanban__card-title">{card.title}</span>
                          {card.description && (
                            <span className="nexa-kanban__card-description">{card.description}</span>
                          )}
                          {card.labels && card.labels.length > 0 && (
                            <span className="nexa-kanban__labels">
                              {card.labels.map((label) => (
                                <span key={label.text} className={getKanbanLabelClassName(label)}>
                                  {label.text}
                                </span>
                              ))}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
              {column.cards.length === 0 && <li className="nexa-kanban__empty">{texts.empty}</li>}
            </ul>
            {onAddCard && !readOnly && !column.disabled && (
              <button type="button" className="nexa-kanban__add" onClick={() => onAddCard(column)}>
                <PathIcon d={KANBAN_ADD_ICON_PATH} />
                {texts.addCard}
              </button>
            )}
          </section>
        );
      })}
      <p id={`${id}-help`} className="nexa-kanban__hidden">
        {texts.instructions}
      </p>
      <div className="nexa-kanban__hidden" role="status" aria-live="assertive">
        {status}
      </div>
    </div>
  );
}
