import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { KanbanColumnInput, KanbanMove } from "@nexa-ui/core";
import { NEXA_KANBAN } from "./kanban";

@Component({
  imports: [NEXA_KANBAN],
  template: `<nexa-kanban
    ariaLabel="Tasks"
    reorderColumns
    addable
    [pressable]="pressable()"
    [enforceLimits]="enforce()"
    [(columns)]="columns"
    (itemMove)="moves.push($event)"
    (cardPress)="pressed = $event.card.value"
    (cardAdd)="added = $event.value"
  />`,
})
class Host {
  readonly enforce = signal(false);
  readonly pressable = signal(false);
  readonly moves: KanbanMove[] = [];
  pressed = "";
  added = "";
  readonly columns = signal<readonly KanbanColumnInput[]>([
    { value: "todo", title: "To do", cards: ["a", "b"].map((v) => ({ value: v, title: `Card ${v}` })) },
    { value: "doing", title: "Doing", limit: 1, cards: [{ value: "c", title: "Card c" }] },
    { value: "done", title: "Done", cards: [] },
  ]);
}

describe("NexaKanban", () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const card = (value: string) => root.querySelector<HTMLElement>(`[data-kanban-card="${value}"]`)!;
    const press = async (key: string) => {
      document.activeElement!.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      await fixture.whenStable();
    };
    const look = () =>
      [...root.querySelectorAll("[data-kanban-list]")]
        .map((list) =>
          [...list.querySelectorAll("[data-kanban-card]")]
            .map((el) => el.getAttribute("data-kanban-card"))
            .join(""),
        )
        .join("|");
    return { fixture, host: fixture.componentInstance, root, card, press, look };
  }
  afterEach(() => (document.body.innerHTML = ""));

  it("moves a card with the keyboard and keeps the focus on it", async () => {
    const { host, root, card, press, look } = await setup();
    card("b").focus();
    await press(" ");
    await press("ArrowRight");
    expect(look()).toBe("a|cb|");
    expect(document.activeElement).toBe(card("b"));
    expect(host.moves).toHaveLength(0);
    await press(" ");
    expect(host.moves).toEqual([
      { kind: "card", value: "b", from: { column: "todo", index: 1 }, to: { column: "doing", index: 1 } },
    ]);
    expect(host.columns()[1]!.cards).toHaveLength(2);
    expect(root.querySelector("[role=status]")!.textContent).toBe(
      "Dropped Card b, position 2 of 2 in Doing.",
    );
  });

  it("puts it back with Escape and skips full columns", async () => {
    const { fixture, host, card, press, look } = await setup();
    host.enforce.set(true);
    await fixture.whenStable();
    card("a").focus();
    await press("Enter");
    await press("ArrowRight");
    expect(look()).toBe("b|c|a");
    await press("Escape");
    expect(look()).toBe("ab|c|");
    expect(document.activeElement).toBe(card("a"));
  });

  it("presses, adds, and moves a column", async () => {
    const { fixture, host, root, card, press, look } = await setup();
    host.pressable.set(true);
    await fixture.whenStable();
    card("a").focus();
    await press("Enter");
    expect(host.pressed).toBe("a");
    root.querySelectorAll<HTMLElement>(".nexa-kanban__add")[2]!.click();
    expect(host.added).toBe("done");
    const grip = () => root.querySelector<HTMLElement>('[aria-label="Move To do"]')!;
    grip().focus();
    grip().click();
    await fixture.whenStable();
    await press("ArrowRight");
    expect(look()).toBe("c|ab|");
    expect(document.activeElement).toBe(grip());
    grip().click();
    await fixture.whenStable();
    expect(host.columns().map((column) => column.value)).toEqual(["doing", "todo", "done"]);
  });
});
