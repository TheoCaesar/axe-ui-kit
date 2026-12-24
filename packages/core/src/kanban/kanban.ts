import { cx } from "../utils/cx";
import { Keys } from "../utils/keys";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Kanban: columns with cards that you move by dragging or with the keyboard.
 *
 * Anatomy:
 *
 *   div.nexa-kanban                        role="group", scrolls sideways
 *     section.nexa-kanban__column          data-kanban-column
 *       header.nexa-kanban__header
 *         button.nexa-kanban__grip         with `reorderColumns`
 *         h3.nexa-kanban__title
 *         span.nexa-kanban__count          "3" or "3 / 5"
 *       ul.nexa-kanban__cards              data-kanban-list, scrolls up and down
 *         li
 *           div.nexa-kanban__card          data-kanban-card
 *       button.nexa-kanban__add
 *     p                                    how the keyboard works, for screen readers
 *     div role="status"                    says what happened
 *
 * While something is dragged, the board shows how it would be after dropping
 * (the "draft"). Only a drop changes the real columns.
 */

export const KANBAN_SIZES = ["sm", "md", "lg"] as const;
export const KANBAN_VARIANTS = ["filled", "outline", "plain"] as const;
export const KANBAN_COLORS = ["neutral", "primary", "accent", "success", "warning", "danger", "info"] as const;

export type KanbanSize = (typeof KANBAN_SIZES)[number];
/** The look of the columns. */
export type KanbanVariant = (typeof KANBAN_VARIANTS)[number];
export type KanbanColor = (typeof KANBAN_COLORS)[number];

export interface KanbanLabelInput {
  text: string;
  color?: KanbanColor;
}

export interface KanbanCardInput {
  /** Unique on the whole board. */
  value: string;
  title: string;
  description?: string;
  /** Small coloured labels below the text. */
  labels?: readonly KanbanLabelInput[];
  /** Can't be moved. */
  disabled?: boolean;
  /** Anything else you need to draw your own cards. */
  data?: unknown;
}

export interface KanbanColumnInput {
  /** Unique among the columns. */
  value: string;
  title: string;
  /** Colour of the dot before the title. Leave it out for no dot. */
  color?: KanbanColor;
  /** The most cards that should be in here. Shown as "3 / 5". */
  limit?: number;
  /** Cards can't go in or out, and it can't be moved. */
  disabled?: boolean;
  cards: readonly KanbanCardInput[];
}

export interface KanbanOptions {
  size?: KanbanSize;
  variant?: KanbanVariant;
  /** The columns can be moved too. */
  reorderColumns?: boolean;
  /** Refuse cards in a column that is full, instead of only showing it. */
  enforceLimits?: boolean;
  /** Only look, nothing moves. */
  readOnly?: boolean;
}

export const KANBAN_DEFAULTS: Required<KanbanOptions> = {
  size: "md",
  variant: "filled",
  reorderColumns: false,
  enforceLimits: false,
  readOnly: false,
};

export const KANBAN_CLASS = "nexa-kanban";
export const KANBAN_GRIP_ICON_PATH = "M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01";
export const KANBAN_ADD_ICON_PATH = "M12 5v14M5 12h14";

export interface KanbanPosition {
  column: string;
  /** Place in the list, from 0, counted without the thing that moves. */
  index: number;
}

/** Where something ended up, in words for a screen reader. Positions count from 1. */
export interface KanbanAnnouncement {
  title: string;
  position: number;
  total: number;
  /** Title of the column. Empty when a column itself moves. */
  column: string;
}

export interface KanbanLabels {
  /** How the keyboard works. Read out after the name of a card. */
  instructions: string;
  /** What a card is called. */
  cardRole: string;
  empty: string;
  addCard: string;
  moveColumn: (title: string) => string;
  count: (count: number, limit: number | undefined) => string;
  picked: (at: KanbanAnnouncement) => string;
  moved: (at: KanbanAnnouncement) => string;
  dropped: (at: KanbanAnnouncement) => string;
  cancelled: (at: KanbanAnnouncement) => string;
}

const describe = ({ position, total, column }: KanbanAnnouncement) =>
  `position ${position} of ${total}${column ? ` in ${column}` : ""}`;

export const KANBAN_LABELS: KanbanLabels = {
  instructions:
    "Press the space bar to pick up, the arrow keys to move, the space bar again to drop, or Escape to cancel.",
  cardRole: "movable card",
  empty: "No cards",
  addCard: "Add card",
  moveColumn: (title) => `Move ${title}`,
  count: (count, limit) => (limit === undefined ? `${count} cards` : `${count} cards, at most ${limit}`),
  picked: (at) => `Picked up ${at.title}, ${describe(at)}.`,
  moved: (at) => `${at.title}: ${describe(at)}.`,
  dropped: (at) => `Dropped ${at.title}, ${describe(at)}.`,
  cancelled: (at) => `Cancelled. ${at.title} is back at ${describe(at)}.`,
};

export function resolveKanbanOptions(options: KanbanOptions = {}): Required<KanbanOptions> {
  return resolveOptions(KANBAN_DEFAULTS, options);
}

export function getKanbanClassName(options: KanbanOptions = {}): string {
  const o = resolveKanbanOptions(options);
  return cx(
    KANBAN_CLASS,
    `${KANBAN_CLASS}--${o.size}`,
    `${KANBAN_CLASS}--${o.variant}`,
    o.readOnly && `${KANBAN_CLASS}--readonly`,
  );
}

export function getKanbanLabelClassName(label: KanbanLabelInput): string {
  return `${KANBAN_CLASS}__label ${KANBAN_CLASS}__label--${label.color ?? "neutral"}`;
}

/* ---------- Data ---------- */

export function findKanbanCard(
  columns: readonly KanbanColumnInput[],
  value: string,
): { card: KanbanCardInput; column: KanbanColumnInput; index: number } | null {
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.value === value);
    if (index !== -1) return { card: column.cards[index]!, column, index };
  }
  return null;
}

const insert = <T>(list: readonly T[], index: number, item: T): T[] => [
  ...list.slice(0, Math.max(0, index)),
  item,
  ...list.slice(Math.max(0, index)),
];

/** The columns after moving a card. `index` counts without the card itself. */
export function moveKanbanCard(
  columns: readonly KanbanColumnInput[],
  value: string,
  to: KanbanPosition,
): readonly KanbanColumnInput[] {
  const found = findKanbanCard(columns, value);
  if (!found || !columns.some((column) => column.value === to.column)) return columns;
  if (found.column.value === to.column && found.index === to.index) return columns;
  return columns.map((column) => {
    const from = column === found.column;
    if (!from && column.value !== to.column) return column;
    const rest = from ? column.cards.filter((card) => card !== found.card) : column.cards;
    return { ...column, cards: column.value === to.column ? insert(rest, to.index, found.card) : rest };
  });
}

/** The columns after moving one of them. `index` counts without the column itself. */
export function moveKanbanColumn(
  columns: readonly KanbanColumnInput[],
  value: string,
  index: number,
): readonly KanbanColumnInput[] {
  const from = columns.findIndex((column) => column.value === value);
  if (from === -1 || from === index) return columns;
  return insert(
    columns.filter((column) => column.value !== value),
    index,
    columns[from]!,
  );
}

/** Too many cards ("over"), exactly enough ("full"), or room left. */
export function getKanbanLimitState(column: KanbanColumnInput): "over" | "full" | undefined {
  if (column.limit === undefined || column.cards.length < column.limit) return undefined;
  return column.cards.length > column.limit ? "over" : "full";
}

/* ---------- Dragging ---------- */

export type KanbanKind = "card" | "column";

/** Something was dropped in another place. */
export interface KanbanMove {
  kind: KanbanKind;
  /** Value of the card or the column. */
  value: string;
  from: KanbanPosition;
  to: KanbanPosition;
}

export interface KanbanDrag {
  kind: KanbanKind;
  value: string;
  from: KanbanPosition;
  to: KanbanPosition;
  /** The column under the pointer that doesn't take this card. */
  refused: string | null;
  keyboard: boolean;
}

/** Your own rule: may this card go into that column? */
export type KanbanCanDrop = (
  card: KanbanCardInput,
  to: KanbanColumnInput,
  from: KanbanColumnInput,
) => boolean;

export interface KanbanRules {
  enforceLimits?: boolean;
  canDrop?: KanbanCanDrop;
}

export function canDragKanban(
  columns: readonly KanbanColumnInput[],
  kind: KanbanKind,
  value: string,
  options: KanbanOptions = {},
): boolean {
  const o = resolveKanbanOptions(options);
  if (o.readOnly) return false;
  if (kind === "column")
    return o.reorderColumns && columns.some((column) => column.value === value && !column.disabled);
  const found = findKanbanCard(columns, value);
  return !!found && !found.card.disabled && !found.column.disabled;
}

export function startKanbanDrag(
  columns: readonly KanbanColumnInput[],
  kind: KanbanKind,
  value: string,
  keyboard = false,
): KanbanDrag | null {
  let from: KanbanPosition;
  if (kind === "column") {
    const index = columns.findIndex((column) => column.value === value);
    if (index === -1) return null;
    from = { column: value, index };
  } else {
    const found = findKanbanCard(columns, value);
    if (!found) return null;
    from = { column: found.column.value, index: found.index };
  }
  return { kind, value, from, to: from, refused: null, keyboard };
}

export function canDropKanbanCard(
  columns: readonly KanbanColumnInput[],
  value: string,
  column: string,
  rules: KanbanRules = {},
): boolean {
  const found = findKanbanCard(columns, value);
  const to = columns.find((c) => c.value === column);
  if (!found || !to) return false;
  if (found.column === to) return true;
  if (to.disabled) return false;
  if (rules.enforceLimits && getKanbanLimitState(to)) return false;
  return rules.canDrop?.(found.card, to, found.column) ?? true;
}

/** Moves what is dragged. Returns the same object when nothing changes. */
export function moveKanbanDrag(
  columns: readonly KanbanColumnInput[],
  drag: KanbanDrag,
  to: KanbanPosition,
  rules: KanbanRules = {},
): KanbanDrag {
  if (drag.kind === "card" && !canDropKanbanCard(columns, drag.value, to.column, rules))
    return drag.refused === to.column ? drag : { ...drag, refused: to.column };
  const same = drag.to.column === to.column && drag.to.index === to.index;
  return same && drag.refused === null ? drag : { ...drag, to, refused: null };
}

/** The board as it would be after dropping. */
export function getKanbanDraft(
  columns: readonly KanbanColumnInput[],
  drag: KanbanDrag | null,
): readonly KanbanColumnInput[] {
  if (!drag) return columns;
  return drag.kind === "column"
    ? moveKanbanColumn(columns, drag.value, drag.to.index)
    : moveKanbanCard(columns, drag.value, drag.to);
}

/** Where the thing is now, for the announcements. */
export function describeKanbanDrag(
  columns: readonly KanbanColumnInput[],
  drag: KanbanDrag,
  at: KanbanPosition = drag.to,
): KanbanAnnouncement {
  if (drag.kind === "column") {
    const title = columns.find((column) => column.value === drag.value)?.title ?? "";
    return { title, position: at.index + 1, total: columns.length, column: "" };
  }
  const draft = moveKanbanCard(columns, drag.value, at);
  const found = findKanbanCard(draft, drag.value);
  return {
    title: found?.card.title ?? "",
    position: (found?.index ?? 0) + 1,
    total: found?.column.cards.length ?? 0,
    column: found?.column.title ?? "",
  };
}

/* ---------- Keyboard ---------- */

/** Steps sideways: -1, 1 or 0. */
const getSideways = (key: string, rtl: boolean): -1 | 0 | 1 => {
  if (key === Keys.ArrowLeft) return rtl ? 1 : -1;
  if (key === Keys.ArrowRight) return rtl ? -1 : 1;
  return 0;
};

/** Where an arrow key takes what is picked up, or null. Columns that refuse it are skipped. */
export function getKanbanKeyTarget(
  columns: readonly KanbanColumnInput[],
  drag: KanbanDrag,
  key: string,
  rules: KanbanRules = {},
  rtl = false,
): KanbanPosition | null {
  const side = getSideways(key, rtl);
  if (drag.kind === "column") {
    const index = drag.to.index + side;
    return side === 0 || index < 0 || index >= columns.length ? null : { column: drag.value, index };
  }
  const at = columns.findIndex((column) => column.value === drag.to.column);
  const count = (column: KanbanColumnInput) =>
    column.cards.filter((card) => card.value !== drag.value).length;
  if (side !== 0) {
    for (let i = at + side; i >= 0 && i < columns.length; i += side) {
      const column = columns[i]!;
      if (canDropKanbanCard(columns, drag.value, column.value, rules))
        return { column: column.value, index: Math.min(drag.to.index, count(column)) };
    }
    return null;
  }
  const last = count(columns[at]!);
  const index = {
    [Keys.ArrowUp as string]: drag.to.index - 1,
    [Keys.ArrowDown]: drag.to.index + 1,
    [Keys.Home]: 0,
    [Keys.End]: last,
  }[key];
  return index === undefined || index < 0 || index > last || index === drag.to.index
    ? null
    : { column: drag.to.column, index };
}

/** The card an arrow key goes to when nothing is picked up, or null. */
export function getKanbanFocusTarget(
  columns: readonly KanbanColumnInput[],
  value: string,
  key: string,
  rtl = false,
): string | null {
  const found = findKanbanCard(columns, value);
  if (!found) return null;
  const { cards } = found.column;
  const side = getSideways(key, rtl);
  if (side !== 0) {
    for (let i = columns.indexOf(found.column) + side; i >= 0 && i < columns.length; i += side) {
      const other = columns[i]!.cards;
      if (other.length > 0) return other[Math.min(found.index, other.length - 1)]!.value;
    }
    return null;
  }
  const index = {
    [Keys.ArrowUp as string]: found.index - 1,
    [Keys.ArrowDown]: found.index + 1,
    [Keys.Home]: 0,
    [Keys.End]: cards.length - 1,
  }[key];
  return index === undefined ? null : (cards[index]?.value ?? null);
}

/** The card Tab goes to: the last one used, else the first of the board. */
export function getKanbanTabStop(
  columns: readonly KanbanColumnInput[],
  active: string | null,
): string | null {
  if (active !== null && findKanbanCard(columns, active)) return active;
  return columns.find((column) => column.cards.length > 0)?.cards[0]?.value ?? null;
}
