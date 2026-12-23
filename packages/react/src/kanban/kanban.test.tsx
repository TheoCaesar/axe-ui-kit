import type { KanbanColumnInput } from "@nexa-ui/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Kanban } from "./kanban";

afterEach(cleanup);
const columns: KanbanColumnInput[] = [
  { value: "todo", title: "To do", cards: ["a", "b"].map((v) => ({ value: v, title: `Card ${v}` })) },
  { value: "doing", title: "Doing", limit: 1, cards: [{ value: "c", title: "Card c" }] },
  { value: "done", title: "Done", cards: [] },
];
const card = (name: string) => screen.getByRole("button", { name: `Card ${name}` });
const look = () =>
  [...document.querySelectorAll("[data-kanban-list]")]
    .map((list) =>
      [...list.querySelectorAll("[data-kanban-card]")]
        .map((el) => el.getAttribute("data-kanban-card"))
        .join(""),
    )
    .join("|");
const key = (name: string) => fireEvent.keyDown(document.activeElement!, { key: name });
const status = () => screen.getByRole("status").textContent;

describe("<Kanban>", () => {
  it("moves a card with the keyboard and keeps the focus on it", () => {
    const onMove = vi.fn();
    const onColumnsChange = vi.fn();
    render(
      <Kanban
        aria-label="Tasks"
        defaultColumns={columns}
        onMove={onMove}
        onColumnsChange={onColumnsChange}
      />,
    );
    act(() => card("a").focus());
    key("ArrowDown");
    expect(document.activeElement).toBe(card("b"));
    key(" ");
    expect(status()).toBe("Picked up Card b, position 2 of 2 in To do.");
    key("ArrowRight");
    expect(look()).toBe("a|cb|");
    expect(document.activeElement).toBe(card("b"));
    expect(onColumnsChange).not.toHaveBeenCalled();
    key(" ");
    expect(status()).toBe("Dropped Card b, position 2 of 2 in Doing.");
    expect(onMove).toHaveBeenCalledWith({
      kind: "card",
      value: "b",
      from: { column: "todo", index: 1 },
      to: { column: "doing", index: 1 },
    });
    expect(onColumnsChange).toHaveBeenCalledOnce();
    expect(screen.getByText("2 / 1").getAttribute("data-limit")).toBe("over");
  });

  it("puts it back with Escape", () => {
    render(<Kanban aria-label="Tasks" defaultColumns={columns} />);
    act(() => card("a").focus());
    key("Enter");
    key("ArrowRight");
    key("ArrowRight");
    expect(look()).toBe("b|c|a");
    key("Escape");
    expect(look()).toBe("ab|c|");
    expect(document.activeElement).toBe(card("a"));
    expect(status()).toContain("Cancelled");
  });

  it("follows the rules", () => {
    const { rerender } = render(<Kanban aria-label="Tasks" defaultColumns={columns} enforceLimits />);
    act(() => card("a").focus());
    key(" ");
    key("ArrowRight");
    expect(look()).toBe("b|c|a");
    key("Escape");
    rerender(<Kanban aria-label="Tasks" defaultColumns={columns} readOnly />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("presses and adds cards, and draws your own", () => {
    const onCardPress = vi.fn();
    const onAddCard = vi.fn();
    render(
      <Kanban
        aria-label="Tasks"
        columns={columns}
        onCardPress={onCardPress}
        onAddCard={onAddCard}
        renderCard={(item) => <button>Edit {item.value}</button>}
      />,
    );
    fireEvent.click(screen.getByRole("group", { name: "Card a" }));
    expect(onCardPress).toHaveBeenCalledWith(columns[0]!.cards[0], columns[0]);
    fireEvent.click(screen.getByRole("button", { name: "Edit a" }));
    expect(onCardPress).toHaveBeenCalledOnce();
    fireEvent.click(screen.getAllByRole("button", { name: "Add card" })[2]!);
    expect(onAddCard).toHaveBeenCalledWith(columns[2]);
  });

  it("moves a column from its grip", () => {
    const onMove = vi.fn();
    render(<Kanban aria-label="Tasks" defaultColumns={columns} reorderColumns onMove={onMove} />);
    const grip = () => screen.getByRole("button", { name: "Move To do" });
    act(() => grip().focus());
    fireEvent.click(grip());
    key("ArrowRight");
    expect(look()).toBe("c|ab|");
    expect(document.activeElement).toBe(grip());
    fireEvent.click(grip());
    expect(onMove.mock.calls[0]?.[0]).toMatchObject({ kind: "column", to: { index: 1 } });
  });
});
