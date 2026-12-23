import { describe, expect, it } from "vitest";
import { getEdgeScroll } from "../utils/drag";
import {
  KANBAN_LABELS,
  canDragKanban,
  canDropKanbanCard,
  describeKanbanDrag,
  getKanbanDraft,
  getKanbanFocusTarget,
  getKanbanKeyTarget,
  getKanbanLimitState,
  getKanbanTabStop,
  moveKanbanCard,
  moveKanbanColumn,
  moveKanbanDrag,
  startKanbanDrag,
  type KanbanColumnInput,
} from "./kanban";

const card = (value: string, extra = {}) => ({ value, title: value.toUpperCase(), ...extra });
const columns: KanbanColumnInput[] = [
  { value: "todo", title: "To do", cards: [card("a"), card("b"), card("c", { disabled: true })] },
  { value: "doing", title: "Doing", limit: 1, cards: [card("d")] },
  { value: "empty", title: "Empty", cards: [] },
  { value: "done", title: "Done", disabled: true, cards: [card("e")] },
];
const look = (list: readonly KanbanColumnInput[]) =>
  list.map((column) => column.cards.map((c) => c.value).join("")).join("|");

describe("moving", () => {
  it("moves a card in its column and to another", () => {
    expect(look(moveKanbanCard(columns, "a", { column: "todo", index: 1 }))).toBe("bac|d||e");
    expect(look(moveKanbanCard(columns, "a", { column: "doing", index: 1 }))).toBe("bc|da||e");
    expect(look(moveKanbanCard(columns, "d", { column: "empty", index: 0 }))).toBe("abc||d|e");
    expect(moveKanbanCard(columns, "a", { column: "todo", index: 0 })).toBe(columns);
    expect(moveKanbanCard(columns, "a", { column: "nope", index: 0 })).toBe(columns);
    // Columns that don't change stay the same object.
    expect(moveKanbanCard(columns, "a", { column: "doing", index: 0 })[3]).toBe(columns[3]);
  });
  it("moves a column", () => {
    expect(moveKanbanColumn(columns, "todo", 2).map((c) => c.value)).toEqual([
      "doing",
      "empty",
      "todo",
      "done",
    ]);
    expect(moveKanbanColumn(columns, "todo", 0)).toBe(columns);
  });
});

describe("rules", () => {
  it("knows what can be picked up", () => {
    expect(canDragKanban(columns, "card", "a")).toBe(true);
    expect(canDragKanban(columns, "card", "c")).toBe(false);
    expect(canDragKanban(columns, "card", "e")).toBe(false);
    expect(canDragKanban(columns, "card", "a", { readOnly: true })).toBe(false);
    expect(canDragKanban(columns, "column", "todo")).toBe(false);
    expect(canDragKanban(columns, "column", "todo", { reorderColumns: true })).toBe(true);
  });
  it("knows where it can go", () => {
    expect(canDropKanbanCard(columns, "a", "doing")).toBe(true);
    expect(canDropKanbanCard(columns, "a", "doing", { enforceLimits: true })).toBe(false);
    expect(canDropKanbanCard(columns, "d", "doing", { enforceLimits: true })).toBe(true);
    expect(canDropKanbanCard(columns, "a", "done")).toBe(false);
    expect(canDropKanbanCard(columns, "a", "empty", { canDrop: () => false })).toBe(false);
  });
  it("marks full columns", () => {
    expect(getKanbanLimitState(columns[1]!)).toBe("full");
    expect(getKanbanLimitState({ ...columns[1]!, limit: 0 })).toBe("over");
    expect(getKanbanLimitState(columns[0]!)).toBeUndefined();
  });
});

describe("dragging", () => {
  it("shows a draft and leaves the columns alone", () => {
    const drag = startKanbanDrag(columns, "card", "a")!;
    const moved = moveKanbanDrag(columns, drag, { column: "doing", index: 0 });
    expect(look(getKanbanDraft(columns, moved))).toBe("bc|ad||e");
    expect(look(columns)).toBe("abc|d||e");
    expect(moveKanbanDrag(columns, moved, { column: "doing", index: 0 })).toBe(moved);
    const refused = moveKanbanDrag(columns, moved, { column: "done", index: 0 });
    expect(refused).toMatchObject({ refused: "done", to: { column: "doing" } });
    expect(KANBAN_LABELS.moved(describeKanbanDrag(columns, moved))).toBe("A: position 1 of 2 in Doing.");
  });
  it("moves with the keys, past columns that refuse", () => {
    const drag = startKanbanDrag(columns, "card", "b", true)!;
    const go = (key: string, rules = {}, rtl = false) => getKanbanKeyTarget(columns, drag, key, rules, rtl);
    expect(go("ArrowUp")).toEqual({ column: "todo", index: 0 });
    expect(go("ArrowDown")).toEqual({ column: "todo", index: 2 });
    expect(go("ArrowRight")).toEqual({ column: "doing", index: 1 });
    expect(go("ArrowRight", { enforceLimits: true })).toEqual({ column: "empty", index: 0 });
    expect(go("ArrowLeft")).toBeNull();
    expect(go("ArrowLeft", {}, true)).toEqual({ column: "doing", index: 1 });
    expect(go("x")).toBeNull();
    const column = startKanbanDrag(columns, "column", "todo", true)!;
    expect(getKanbanKeyTarget(columns, column, "ArrowRight")).toEqual({ column: "todo", index: 1 });
    expect(describeKanbanDrag(columns, column)).toMatchObject({ position: 1, total: 4, column: "" });
  });
  it("walks over the cards", () => {
    expect(getKanbanFocusTarget(columns, "a", "ArrowDown")).toBe("b");
    expect(getKanbanFocusTarget(columns, "d", "ArrowRight")).toBe("e");
    expect(getKanbanFocusTarget(columns, "c", "ArrowRight")).toBe("d");
    expect(getKanbanFocusTarget(columns, "a", "End")).toBe("c");
    expect(getKanbanFocusTarget(columns, "a", "ArrowUp")).toBeNull();
    expect(getKanbanTabStop(columns, null)).toBe("a");
    expect(getKanbanTabStop(columns, "gone")).toBe("a");
  });
  it("scrolls near the edges only", () => {
    expect(getEdgeScroll(200, 0, 400)).toBe(0);
    expect(getEdgeScroll(0, 0, 400)).toBe(-14);
    expect(getEdgeScroll(400, 0, 400)).toBe(14);
  });
});
