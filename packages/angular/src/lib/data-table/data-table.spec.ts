import { Component, signal } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import type { DataTableColumn, DataTableLabels, DataTableManual, DataTableState } from "@nexa-ui/core";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_DATA_TABLE } from "./data-table";

interface Person {
  id: string;
  name: string;
  team: string;
  age: number;
  children?: Person[];
}
const people: Person[] = [
  { id: "1", name: "Cleo", team: "Sales", age: 41 },
  { id: "2", name: "Adam", team: "Design", age: 29 },
  { id: "3", name: "Bo", team: "Sales", age: 35 },
];
const makeMany = (count: number): Person[] =>
  Array.from({ length: count }, (_, i) => ({ id: `${i + 1}`, name: `Person ${i + 1}`, team: "A", age: i }));

@Component({
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People"
      [columns]="columns"
      [data]="data()"
      [(state)]="state"
      [selection]="selection()"
      [isRowSelectable]="isRowSelectable()"
      [getRowLabel]="getRowLabel"
      [getSubRows]="getSubRows()"
      [filterDisplay]="filterDisplay()"
      [columnMenu]="features()"
      [reorderable]="features()"
      [pinnable]="features()"
      [groupable]="features()"
      [resizable]="features()"
      [showColumns]="features()"
      [showTotals]="features()"
      [showExport]="features()"
      [showSearch]="features()"
      [virtual]="virtual()"
      [pagination]="!virtual()"
      [manual]="manual()"
      [rowCount]="rowCount()"
      [loading]="loading()"
      [error]="error()"
      [labels]="labels()"
    />
  `,
})
class Host {
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name", filter: "text" },
    { id: "team", header: "Team", filter: "select" },
    { id: "age", header: "Age", align: "end", filter: "number", aggregate: "sum" },
  ];
  readonly data = signal<Person[]>(people);
  readonly state = signal<Partial<DataTableState>>({});
  readonly selection = signal<"none" | "single" | "multiple">("none");
  readonly isRowSelectable = signal<(row: Person) => boolean>(() => true);
  readonly getRowLabel = (row: Person) => row.name;
  readonly getSubRows = signal<((row: Person) => Person[] | undefined) | undefined>(undefined);
  readonly filterDisplay = signal<"popover" | "row" | "none">("popover");
  readonly features = signal(false);
  readonly virtual = signal(false);
  readonly manual = signal<DataTableManual>(false);
  readonly rowCount = signal<number | undefined>(undefined);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly labels = signal<Partial<DataTableLabels>>({});
}

@Component({
  imports: [NEXA_DATA_TABLE, NEXA_MENU],
  template: `
    <nexa-data-table
      ariaLabel="People"
      scrollBody
      paginationAlign="split"
      [paginationPosition]="position()"
      [columns]="columns"
      [data]="data"
      [getRowLabel]="getRowLabel"
    >
      <ng-template nexaTableRowMenu let-row>
        <button nexaMenuItem (click)="removed.push(row.name)">Delete</button>
      </ng-template>
    </nexa-data-table>
  `,
})
class LayoutHost {
  readonly columns: DataTableColumn<Person>[] = [{ id: "name", header: "Name" }];
  readonly data = makeMany(30);
  readonly position = signal<"top" | "bottom" | "both">("bottom");
  readonly getRowLabel = (row: Person) => row.name;
  readonly removed: string[] = [];
}

@Component({
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      caption="People"
      [selection]="selection()"
      clickableRows
      [columns]="columns"
      [data]="data()"
      [hasDetail]="hasDetail"
      (rowClick)="clicked.push($event.row.name)"
    >
      <ng-template nexaTableCell="name" let-row let-value="value"
        ><button>{{ value }}, {{ row.age }}</button></ng-template
      >
      <ng-template nexaTableHeader="team"><em>Group</em></ng-template>
      <ng-template nexaTableFooter="name" let-rows>{{ rows.length }} people</ng-template>
      <ng-template nexaTableDetail let-row
        ><p>About {{ row.name }}</p></ng-template
      >
      <ng-template nexaTableToolbar><button>Invite</button></ng-template>
      <ng-template nexaTableBulkActions let-rows let-ids="ids"
        ><button>Mail {{ rows[0]?.name }} ({{ ids.length }})</button></ng-template
      >
      <ng-template nexaTableEmpty>Nobody yet</ng-template>
    </nexa-data-table>
  `,
})
class TemplatesHost {
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "team", header: "Team" },
  ];
  readonly data = signal<Person[]>(people);
  readonly selection = signal<"single" | "multiple">("multiple");
  readonly hasDetail = (row: Person) => row.id !== "2";
  readonly clicked: string[] = [];
}

@Component({
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People"
      clickableRows
      [columns]="columns"
      [data]="data"
      (rowClick)="rowClicks = rowClicks + 1"
    >
      <ng-template nexaTableCell="actions" let-row>
        <button [disabled]="row.team === 'Design'" (click)="edited.push(row.name)">
          Edit {{ row.name }}
        </button>
        @if (row.age > 40) {
          <button>Retire {{ row.name }}</button>
        }
      </ng-template>
    </nexa-data-table>
  `,
})
class ActionsHost {
  readonly columns: DataTableColumn<Person>[] = [
    { id: "name", header: "Name" },
    { id: "actions", header: "Actions", actions: true },
  ];
  readonly data = people;
  readonly edited: string[] = [];
  rowClicks = 0;
}

let fixture: ComponentFixture<unknown>;
async function setup<H>(type: new () => H, prepare?: (host: H) => void): Promise<H> {
  const created = TestBed.createComponent(type);
  fixture = created;
  prepare?.(created.componentInstance);
  await created.whenStable();
  return created.componentInstance;
}

const all = <E extends Element = HTMLElement>(selector: string) => [
  ...document.querySelectorAll<E>(selector),
];
const text = (element: Element | null | undefined) => element?.textContent?.replace(/\s+/g, " ").trim();
const nameOf = (element: Element) => element.getAttribute("aria-label") ?? text(element);
const bodyRows = () => all("tbody > tr");
const names = () => bodyRows().map((row) => text(row.querySelector("td:not(.nexa-data-table__control)")));
const heads = () => all("th[data-column]").map((head) => head.dataset["column"]);
function get(name: string, selector = "button"): HTMLElement {
  const found = all(selector).find((element) => nameOf(element) === name);
  if (!found) throw new Error(`No ${selector} named "${name}" in: ${all(selector).map(nameOf).join(" | ")}`);
  return found;
}
async function click(target: string | Element, init: MouseEventInit = {}) {
  const element = typeof target === "string" ? get(target) : target;
  element.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ...init }));
  await fixture.whenStable();
}
async function type(input: Element, value: string) {
  (input as HTMLInputElement).value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  await fixture.whenStable();
}
async function menuItem(menu: string, item: string) {
  await click(menu);
  await click(item);
}

describe("NexaDataTable", () => {
  it("is a real table with a name", async () => {
    await setup(Host);
    expect(document.querySelector("table")!.getAttribute("aria-label")).toBe("People");
    expect(all("th").map(text)).toEqual(["Name", "Team", "Age"]);
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("sorts with a click, and on more columns with Shift", async () => {
    const host = await setup(Host);
    await click("Name");
    expect(names()).toEqual(["Adam", "Bo", "Cleo"]);
    const head = document.querySelector('th[data-column="name"]')!;
    expect(head.getAttribute("aria-sort")).toBe("ascending");
    await click("Name");
    expect(names()).toEqual(["Cleo", "Bo", "Adam"]);
    await click("Name");
    expect(head.hasAttribute("aria-sort")).toBe(false);
    await click("Team");
    await click("Name", { shiftKey: true });
    expect(names()).toEqual(["Adam", "Bo", "Cleo"]);
    expect(host.state().sort).toEqual([
      { id: "team", direction: "asc" },
      { id: "name", direction: "asc" },
    ]);
    expect(get("Name 2")).toBeTruthy();
  });

  it("searches, tells how many were found, and shows when there are none", async () => {
    await setup(Host, (host) => host.features.set(true));
    const field = document.querySelector("input[type=search]")!;
    await type(field, "sales");
    expect(names()).toEqual(["Cleo", "Bo"]);
    expect(text(document.querySelector("nexa-data-table > [role=status]"))).toBe("2 results");
    await type(field, "xyz");
    expect(text(document.querySelector("tbody"))).toBe("No results found");
  });

  it("filters from the header", async () => {
    await setup(Host);
    await click("Filter Team");
    const design = all("nexa-checkbox").find((box) => text(box) === "Design")!;
    await click(design.querySelector("input")!);
    expect(names()).toEqual(["Adam"]);
    await click("Clear filters");
    expect(names()).toHaveLength(3);
  });

  it("filters from a row below the header", async () => {
    await setup(Host, (host) => host.filterDisplay.set("row"));
    await type(get("Filter Name", "input"), "o");
    expect(names()).toEqual(["Cleo", "Bo"]);
    await type(get("Filter Age: Max", "input"), "35");
    expect(names()).toEqual(["Bo"]);
  });

  it("leaves the filters to a FilterBar", async () => {
    await setup(Host, (host) => {
      host.filterDisplay.set("none");
      host.state.set({ filters: { name: "o" } });
    });
    expect(names()).toEqual(["Cleo", "Bo"]);
    expect(document.body.textContent).not.toContain("Clear filters");
    expect(document.querySelector('[aria-label^="Filter"]')).toBeNull();
  });

  it("pages, and keeps the row in view when the page size changes", async () => {
    const host = await setup(Host, (host) => host.data.set(makeMany(30)));
    expect(names()).toHaveLength(10);
    await click("Page 3");
    expect(names()[0]).toBe("Person 21");
    const size = document.querySelector<HTMLSelectElement>("nexa-pagination select")!;
    size.value = "25";
    size.dispatchEvent(new Event("change", { bubbles: true }));
    await fixture.whenStable();
    expect(host.state()).toMatchObject({ page: 1, pageSize: 25 });
    expect(names()).toHaveLength(25);
  });

  it("selects rows, a page and everything", async () => {
    const host = await setup(Host, (host) => {
      host.data.set(makeMany(30));
      host.selection.set("multiple");
    });
    await click(get("Select row: Person 2", "input"));
    await click(get("Select row: Person 5", "input"), { shiftKey: true });
    expect(host.state().selected).toEqual(["2", "3", "4", "5"]);
    const page = get("Select all rows on this page", "input") as HTMLInputElement;
    expect(page.indeterminate).toBe(true);
    await click(page);
    expect(host.state().selected).toHaveLength(10);
    await click("Select all 30");
    expect(host.state().selected).toHaveLength(30);
    await click("Clear selection");
    expect(host.state().selected).toEqual([]);
  });

  it("selects one at a time, and not what can't be selected", async () => {
    const host = await setup(Host, (host) => {
      host.selection.set("single");
      host.isRowSelectable.set((row) => row.id !== "3");
    });
    const boxes = all<HTMLInputElement>("tbody input");
    expect(boxes.map((box) => box.disabled)).toEqual([false, false, true]);
    await click(boxes[0]!);
    await click(boxes[1]!);
    expect(host.state().selected).toEqual(["2"]);
    expect(all<HTMLInputElement>("tbody input").map((box) => box.checked)).toEqual([false, true, false]);
  });

  it("shows a tree", async () => {
    await setup(Host, (host) => {
      host.data.set([{ ...people[0]!, children: [people[1]!] }, people[2]!]);
      host.getSubRows.set((row) => row.children);
    });
    expect(names()).toEqual(["Cleo", "Bo"]);
    await click("Show more");
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
    await click("Show less");
    expect(names()).toEqual(["Cleo", "Bo"]);
  });

  it("groups with totals, and stops grouping", async () => {
    const host = await setup(Host, (host) => {
      host.features.set(true);
      host.selection.set("multiple");
    });
    await menuItem("Team options", "Group by this column");
    expect(names()).toEqual(["Team: Sales (2)", "Team: Design (1)"]);
    expect(text(bodyRows()[0]!.lastElementChild)).toBe("76");
    expect(text(document.querySelector("tfoot"))).toBe("105");
    await click("Show more");
    expect(names()).toEqual(["Team: Sales (2)", "Cleo", "Bo", "Team: Design (1)"]);
    await click(all("tbody input")[0]!);
    expect(host.state().selected).toEqual(["1", "3"]);
    await click("Stop grouping by Team");
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("hides, moves, pins and resizes columns", async () => {
    const host = await setup(Host, (host) => host.features.set(true));
    await menuItem("Name options", "Move towards end");
    expect(heads()).toEqual(["team", "name", "age"]);
    await menuItem("Age options", "Pin to start");
    expect(heads()).toEqual(["age", "team", "name"]);
    expect(document.querySelector<HTMLElement>('th[data-column="age"]')!.dataset["pin"]).toBe("start");
    await menuItem("Team options", "Hide column");
    expect(heads()).toEqual(["age", "name"]);
    await menuItem("Columns", "Team");
    expect(heads()).toEqual(["age", "team", "name"]);
    get("Resize Name", "[role=separator]").dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    expect(host.state().widths).toMatchObject({ name: 60 });
  });

  it("draws only the rows in view", async () => {
    await setup(Host, (host) => {
      host.data.set(makeMany(1000));
      host.virtual.set(true);
    });
    expect(bodyRows().length).toBeLessThan(40);
    const scroller = document.querySelector(".nexa-data-table__scroller")!;
    Object.defineProperty(scroller, "clientHeight", { value: 400, configurable: true });
    Object.defineProperty(scroller, "scrollTop", { value: 24_000, configurable: true, writable: true });
    scroller.dispatchEvent(new Event("scroll"));
    await fixture.whenStable();
    expect(names()).toContain("Person 501");
    expect(names()).not.toContain("Person 1");
    expect(document.querySelector("table")!.getAttribute("aria-rowcount")).toBe("1001");
  });

  it("shows that it is loading, empty or broken", async () => {
    const host = await setup(Host, (host) => {
      host.data.set([]);
      host.loading.set(true);
    });
    expect(all("tbody nexa-skeleton")).toHaveLength(30);
    host.data.set(people);
    await fixture.whenStable();
    expect(all(".nexa-data-table__progress [role=progressbar]")).toHaveLength(1);
    expect(names()).toHaveLength(3);
    host.loading.set(false);
    host.error.set("Offline");
    await fixture.whenStable();
    expect(text(document.querySelector("tbody [role=alert]"))).toBe("Offline");
  });

  it("leaves the work to a server", async () => {
    const host = await setup(Host, (host) => {
      host.manual.set(true);
      host.rowCount.set(40);
      host.state.set({ page: 2 });
    });
    expect(text(document.querySelector("nexa-pagination"))).toContain("11–20 of 40");
    await click("Name");
    expect(host.state()).toMatchObject({ page: 1, sort: [{ id: "name", direction: "asc" }] });
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("exports every matching row, not only this page", async () => {
    const create = vi.fn<(blob: Blob) => string>(() => "blob:x");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
    const save = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    await setup(Host, (host) => {
      host.features.set(true);
      host.data.set(makeMany(30));
      host.state.set({ hidden: ["team"] });
    });
    await click("Export");
    expect(save).toHaveBeenCalledOnce();
    const csv = await create.mock.lastCall![0].text();
    expect(csv.split("\r\n")).toHaveLength(31);
    expect(csv).toContain("Name,Age\r\nPerson 1,0");
    vi.unstubAllGlobals();
    save.mockRestore();
  });

  it("speaks other languages", async () => {
    await setup(Host, (host) => {
      host.features.set(true);
      host.labels.set({ search: "Zoeken", pagination: { pageSize: "Rijen per pagina" } });
    });
    expect(get("Zoeken", "input")).toBeTruthy();
    expect(text(document.querySelector("nexa-pagination"))).toContain("Rijen per pagina");
  });

  it("has buttons per row that depend on the row", async () => {
    const host = await setup(ActionsHost);
    expect(all("td > .nexa-data-table__actions").map((cell) => cell.childElementCount)).toEqual([2, 1, 1]);
    expect((get("Edit Adam") as HTMLButtonElement).disabled).toBe(true);
    await click("Edit Bo");
    expect(host.edited).toEqual(["Bo"]);
    expect(host.rowClicks).toBe(0);
    expect(all("button").map(text)).not.toContain("Actions");
  });

  it("has its pages above, below or both", async () => {
    const host = await setup(LayoutHost);
    const table = document.querySelector("nexa-data-table")!;
    const places = () =>
      [...table.children]
        .map((part) => part.className.replace("nexa-data-table__", ""))
        .filter((name) => name === "footer" || name === "frame");
    expect(table.classList.contains("nexa-data-table--scroll-body")).toBe(true);
    expect(places()).toEqual(["frame", "footer"]);
    host.position.set("top");
    await fixture.whenStable();
    expect(places()).toEqual(["footer", "frame"]);
    host.position.set("both");
    await fixture.whenStable();
    expect(places()).toEqual(["footer", "frame", "footer"]);
    expect(all(".nexa-pagination--split")).toHaveLength(2);
  });

  it("opens a right-click menu for a row", async () => {
    const host = await setup(LayoutHost);
    const rightClick = async (index: number) => {
      const event = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 });
      all("tbody td")[index]!.dispatchEvent(event);
      await fixture.whenStable();
      return event.defaultPrevented;
    };
    expect(await rightClick(1)).toBe(true);
    expect(document.querySelector("[role=menu]")!.getAttribute("aria-label")).toBe("Row actions: Person 2");
    expect(all("tbody tr")[1]!.hasAttribute("data-menu-open")).toBe(true);
    await rightClick(2);
    expect(all("[role=menu]")).toHaveLength(1);
    await click(all("[role=menuitem]")[0]!);
    expect(host.removed).toEqual(["Person 3"]);
    expect(all("[role=menu]")).toHaveLength(0);
    expect(all("[data-menu-open]")).toHaveLength(0);
  });

  it("shows your actions for one selected row too", async () => {
    await setup(TemplatesHost, (host) => host.selection.set("single"));
    await click(all("tbody input")[1]!);
    expect(get("Mail Adam (1)")).toBeTruthy();
    expect(all("button").filter((button) => text(button)?.startsWith("Select all"))).toHaveLength(0);
    await click("Clear selection");
    expect(all(".nexa-data-table__bulk")).toHaveLength(0);
  });

  it("draws everything with your templates", async () => {
    const host = await setup(TemplatesHost);
    expect(text(document.querySelector("caption"))).toBe("People");
    expect(names()).toEqual(["Cleo, 41", "Adam, 29", "Bo, 35"]);
    expect(text(document.querySelector("th em"))).toBe("Group");
    expect(text(document.querySelector("tfoot"))).toBe("3 people");
    expect(get("Invite")).toBeTruthy();

    expect(all(".nexa-data-table__toggle")).toHaveLength(2);
    await click("Show more");
    expect(text(document.querySelector(".nexa-data-table__detail"))).toBe("About Cleo");

    await click(get("Select row", "tbody input"));
    expect(get("Mail Cleo (1)")).toBeTruthy();

    await click("Adam, 29");
    expect(host.clicked).toEqual([]);
    await click(all("tbody td").find((cell) => text(cell) === "Design")!);
    expect(host.clicked).toEqual(["Adam"]);

    host.data.set([]);
    await fixture.whenStable();
    expect(text(document.querySelector("tbody"))).toBe("Nobody yet");
  });
});
