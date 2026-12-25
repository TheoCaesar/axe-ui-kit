import type { DataTableState } from "@nexa-ui/core";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuItem } from "../menu/menu";
import { DataTable, type DataTableColumnDef, type DataTableProps } from "./data-table";

afterEach(cleanup);

interface Person {
  id: string;
  name: string;
  team: string;
  age: number;
  born?: string;
}
const people: Person[] = [
  { id: "1", name: "Cleo", team: "Sales", age: 41 },
  { id: "2", name: "Adam", team: "Design", age: 29 },
  { id: "3", name: "Bo", team: "Sales", age: 35 },
];
const many = Array.from({ length: 30 }, (_, i) => ({
  id: `${i + 1}`,
  name: `Person ${i + 1}`,
  team: "A",
  age: i,
}));
const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  { id: "age", header: "Age", align: "end", filter: "number", aggregate: "sum" },
];
const setup = (props: Partial<DataTableProps<Person>> = {}) =>
  render(<DataTable aria-label="People" columns={columns} data={people} {...props} />);

const bodyRows = () => [...document.querySelectorAll("tbody > tr")] as HTMLElement[];
const names = () =>
  bodyRows().map((row) => row.querySelector("td:not(.nexa-data-table__control)")?.textContent);
const click = (name: string | RegExp, role = "button", init = {}) =>
  fireEvent.click(screen.getByRole(role, { name }), init);
const menuItem = (menu: string, item: string) => {
  click(menu);
  click(item, "menuitem");
};

describe("<DataTable>", () => {
  it("is a real table with a name", () => {
    setup();
    const table = screen.getByRole("table", { name: "People" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((head) => head.textContent),
    ).toEqual(["Name", "Team", "Age"]);
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("sorts with a click, and on more columns with Shift", () => {
    setup();
    click("Name");
    expect(names()).toEqual(["Adam", "Bo", "Cleo"]);
    const head = screen.getByRole("columnheader", { name: /Name/ });
    expect(head.getAttribute("aria-sort")).toBe("ascending");
    click("Name");
    expect(names()).toEqual(["Cleo", "Bo", "Adam"]);
    click("Name");
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
    expect(head.hasAttribute("aria-sort")).toBe(false);
    click("Team");
    click("Name", "button", { shiftKey: true });
    expect(names()).toEqual(["Adam", "Bo", "Cleo"]);
    expect(screen.getByRole("button", { name: /^Name\s?2$/ })).toBeTruthy();
  });

  it("searches, tells how many were found, and shows when there are none", () => {
    setup({ showSearch: true });
    const field = screen.getByRole("searchbox", { name: "Search" });
    fireEvent.change(field, { target: { value: "sales" } });
    expect(names()).toEqual(["Cleo", "Bo"]);
    expect(document.querySelector(".nexa-data-table > [role=status]")!.textContent).toBe("2 results");
    fireEvent.change(field, { target: { value: "xyz" } });
    expect(screen.getByText("No results found")).toBeTruthy();
  });

  it("filters from the header", () => {
    setup();
    click("Filter Team");
    fireEvent.click(screen.getByRole("checkbox", { name: "Design" }));
    expect(names()).toEqual(["Adam"]);
    click("Clear");
    expect(names()).toHaveLength(3);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    click("Filter Age");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Min" }), { target: { value: "35" } });
    expect(names()).toEqual(["Cleo", "Bo"]);
    click("Clear filters");
    expect(names()).toHaveLength(3);
  });

  it("leaves the filters to a FilterBar", () => {
    setup({ filterDisplay: "none", defaultState: { filters: { name: "o" } } });
    expect(names()).toEqual(["Cleo", "Bo"]);
    expect(screen.queryByRole("button", { name: /filter/i })).toBeNull();
  });

  it("filters from a row below the header", () => {
    setup({ filterDisplay: "row" });
    fireEvent.change(screen.getByRole("textbox", { name: "Filter Name" }), { target: { value: "o" } });
    expect(names()).toEqual(["Cleo", "Bo"]);
    fireEvent.change(screen.getByRole("spinbutton", { name: "Filter Age: Max" }), {
      target: { value: "35" },
    });
    expect(names()).toEqual(["Bo"]);
  });

  it("pages, and keeps the row in view when the page size changes", () => {
    const onStateChange = vi.fn();
    setup({ data: many, onStateChange });
    expect(names()).toHaveLength(10);
    click("Page 3");
    expect(names()[0]).toBe("Person 21");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "25" } });
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, pageSize: 25 }));
    expect(names()).toHaveLength(25);
  });

  it("selects rows, a page and everything", () => {
    const onStateChange = vi.fn();
    const bulkActions = vi.fn(() => <button>Delete</button>);
    setup({ data: many, selection: "multiple", getRowLabel: (row) => row.name, onStateChange, bulkActions });
    const selected = () => (onStateChange.mock.lastCall![0] as DataTableState).selected;
    fireEvent.click(screen.getByRole("checkbox", { name: "Select row: Person 2" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Select row: Person 5" }), { shiftKey: true });
    expect(selected()).toEqual(["2", "3", "4", "5"]);
    const page = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all rows on this page" });
    expect(page.indeterminate).toBe(true);
    expect(screen.getByText("4 selected")).toBeTruthy();
    expect(bulkActions).toHaveBeenLastCalledWith({ ids: ["2", "3", "4", "5"], rows: many.slice(1, 5) });
    fireEvent.click(page);
    expect(selected()).toHaveLength(10);
    click("Select all 30");
    expect(selected()).toHaveLength(30);
    click("Clear selection");
    expect(selected()).toEqual([]);
    expect(screen.queryByText("Delete")).toBeNull();
  });

  it("selects one at a time, and not what can't be selected", () => {
    const onStateChange = vi.fn();
    setup({ selection: "single", isRowSelectable: (row) => row.id !== "3", onStateChange });
    const boxes = screen.getAllByRole<HTMLInputElement>("checkbox");
    expect(boxes.map((box) => box.disabled)).toEqual([false, false, true]);
    fireEvent.click(boxes[0]!);
    fireEvent.click(boxes[1]!);
    expect(onStateChange.mock.lastCall![0].selected).toEqual(["2"]);
    expect(screen.queryByText("1 selected")).toBeNull();
  });

  it("shows your actions for one selected row too", () => {
    setup({ selection: "single", bulkActions: ({ rows }) => <button>Mail {rows[0]!.name}</button> });
    fireEvent.click(screen.getAllByRole("checkbox")[1]!);
    expect(screen.getByRole("button", { name: "Mail Adam" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Select all/ })).toBeNull();
    click("Clear selection");
    expect(screen.queryByRole("button", { name: "Mail Adam" })).toBeNull();
  });

  it("opens details below a row", () => {
    setup({ renderDetail: (row) => <p>About {row.name}</p>, hasDetail: (row) => row.id !== "2" });
    const buttons = screen.getAllByRole("button", { name: "Show more" });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[1]!);
    expect(screen.getByText("About Bo")).toBeTruthy();
    click("Show less");
    expect(screen.queryByText("About Bo")).toBeNull();
  });

  it("shows a tree", () => {
    const tree = [{ ...people[0]!, children: [people[1]!] }, people[2]!];
    setup({ data: tree, getSubRows: (row) => (row as Person & { children?: Person[] }).children });
    expect(names()).toEqual(["Cleo", "Bo"]);
    click("Show more");
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("groups with totals, and stops grouping", () => {
    setup({ groupable: true, columnMenu: true, showTotals: true, selection: "multiple" });
    menuItem("Team options", "Group by this column");
    expect(names()).toEqual(["Show moreTeam: Sales (2)", "Show moreTeam: Design (1)"].map((t) => t.slice(9)));
    expect(bodyRows()[0]!.lastElementChild!.textContent).toBe("76");
    expect(document.querySelector("tfoot")!.textContent).toBe("105");
    fireEvent.click(screen.getAllByRole("button", { name: "Show more" })[0]!);
    expect(names()).toEqual(["Team: Sales (2)", "Cleo", "Bo", "Team: Design (1)"]);
    fireEvent.click(screen.getAllByRole("checkbox", { name: /^Select group/ })[0]!);
    expect(screen.getByText("2 selected")).toBeTruthy();
    click("Stop grouping by Team");
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
  });

  it("hides, moves and pins columns", () => {
    setup({ columnMenu: true, reorderable: true, pinnable: true, showColumns: true });
    const heads = () => screen.getAllByRole("columnheader").map((head) => head.getAttribute("data-column"));
    menuItem("Name options", "Move towards end");
    expect(heads()).toEqual(["team", "name", "age"]);
    menuItem("Age options", "Pin to start");
    expect(heads()).toEqual(["age", "team", "name"]);
    expect(screen.getByRole("columnheader", { name: /Age/ }).dataset.pin).toBe("start");
    menuItem("Team options", "Hide column");
    expect(heads()).toEqual(["age", "name"]);
    click("Columns");
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Team" }));
    expect(heads()).toEqual(["age", "team", "name"]);
  });

  it("resizes with the keyboard", () => {
    const onStateChange = vi.fn();
    setup({ resizable: true, onStateChange });
    fireEvent.keyDown(screen.getByRole("separator", { name: "Resize Name" }), { key: "ArrowRight" });
    expect(onStateChange.mock.lastCall![0].widths).toEqual({ name: 60, team: 0, age: 0 });
  });

  it("draws only the rows in view", () => {
    const data = Array.from({ length: 1000 }, (_, i) => ({ id: `${i}`, name: `P${i}`, team: "", age: i }));
    setup({ data, virtual: true, pagination: false, maxHeight: 400 });
    expect(bodyRows().length).toBeLessThan(20);
    const scroller = document.querySelector(".nexa-data-table__scroller")!;
    Object.defineProperty(scroller, "clientHeight", { value: 400 });
    scroller.scrollTop = 24_000;
    fireEvent.scroll(scroller);
    expect(screen.getByText("P500")).toBeTruthy();
    expect(screen.queryByText("P0")).toBeNull();
    expect(screen.getByRole("table").getAttribute("aria-rowcount")).toBe("1001");
  });

  it("shows that it is loading, empty or broken", () => {
    const { rerender } = setup({ loading: true, data: [] });
    expect(document.querySelectorAll("tbody .nexa-skeleton").length).toBe(30);
    const table = (props: Partial<DataTableProps<Person>>) => (
      <DataTable aria-label="People" columns={columns} data={[]} {...props} />
    );
    rerender(table({ data: people, loading: true }));
    expect(screen.getByRole("progressbar", { name: "Loading…" })).toBeTruthy();
    expect(names()).toHaveLength(3);
    rerender(table({ empty: "Invite somebody" }));
    expect(screen.getByText("Invite somebody")).toBeTruthy();
    rerender(table({ error: "Offline" }));
    expect(screen.getByRole("alert").textContent).toBe("Offline");
  });

  it("can be controlled in part, and leaves the work to a server", () => {
    const onStateChange = vi.fn();
    function Host() {
      const [page, setPage] = useState(2);
      return (
        <DataTable
          aria-label="People"
          columns={columns}
          data={people}
          manual
          rowCount={40}
          state={{ page }}
          onStateChange={(state) => {
            setPage(state.page);
            onStateChange(state);
          }}
        />
      );
    }
    render(<Host />);
    expect(screen.getByText("11–20 of 40")).toBeTruthy();
    click("Name");
    expect(onStateChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: 1, sort: [{ id: "name", direction: "asc" }] }),
    );
    expect(names()).toEqual(["Cleo", "Adam", "Bo"]);
    expect(screen.getByText("1–10 of 40")).toBeTruthy();
  });

  it("draws cells your way, and tells a click on a row from one on a button", () => {
    const onRowClick = vi.fn();
    const custom: DataTableColumnDef<Person>[] = [
      {
        id: "name",
        header: "Name",
        cell: (row) => <button>{row.name}!</button>,
        footer: (rows) => rows.length,
      },
      { id: "age", header: "Age", format: (age) => `${age} years`, renderHeader: () => <em>Years</em> },
    ];
    setup({ columns: custom, onRowClick });
    click("Adam!");
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("29 years"));
    expect(onRowClick).toHaveBeenCalledWith(people[1], expect.anything());
    expect(document.querySelector("tfoot td")!.textContent).toBe("3");
    expect(document.querySelector("th em")!.textContent).toBe("Years");
  });

  it("has buttons per row that depend on the row", () => {
    const onRowClick = vi.fn();
    const edit = vi.fn();
    const actions: DataTableColumnDef<Person> = {
      id: "actions",
      header: "Actions",
      actions: true,
      cell: (row) => (
        <>
          <button disabled={row.team === "Design"} onClick={() => edit(row.name)}>
            Edit {row.name}
          </button>
          {row.age > 40 && <button>Retire {row.name}</button>}
        </>
      ),
    };
    setup({ columns: [...columns, actions], onRowClick });
    const cells = [...document.querySelectorAll("td > .nexa-data-table__actions")];
    expect(cells.map((cell) => cell.childElementCount)).toEqual([2, 1, 1]);
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Edit Adam" }).disabled).toBe(true);
    click("Edit Bo");
    expect(edit).toHaveBeenCalledWith("Bo");
    expect(onRowClick).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Actions" })).toBeNull();
  });

  it("always scrolls its rows when virtual, or it would draw them all", () => {
    const { rerender } = setup({ virtual: true });
    const scrolls = () => document.querySelector(".nexa-data-table--scroll-body") !== null;
    expect(scrolls()).toBe(true);
    rerender(<DataTable aria-label="People" columns={columns} data={people} virtual maxHeight={300} />);
    expect(scrolls()).toBe(false);
  });

  it("has its pages above, below or both", () => {
    const places = () =>
      [...document.querySelector(".nexa-data-table")!.children]
        .map((part) => part.className.replace("nexa-data-table__", ""))
        .filter((name) => name === "footer" || name === "frame");
    const { rerender } = setup({ data: many });
    expect(places()).toEqual(["frame", "footer"]);
    const table = <DataTable aria-label="People" columns={columns} data={many} paginationAlign="split" />;
    rerender({ ...table, props: { ...table.props, paginationPosition: "top" } });
    expect(places()).toEqual(["footer", "frame"]);
    rerender({ ...table, props: { ...table.props, paginationPosition: "both" } });
    expect(places()).toEqual(["footer", "frame", "footer"]);
    expect(document.querySelectorAll(".nexa-pagination--split")).toHaveLength(2);
    fireEvent.click(screen.getAllByRole("button", { name: "Page 2" })[0]!);
    expect(names()[0]).toBe("Person 11");
    expect(document.querySelectorAll('[aria-current="page"][aria-label="Page 2"]')).toHaveLength(2);
  });

  it("opens a right-click menu for a row, unless there is nothing in it", () => {
    const remove = vi.fn();
    const onRowClick = vi.fn();
    setup({
      onRowClick,
      getRowLabel: (row) => row.name,
      rowMenu: (row) => row.name !== "Bo" && <MenuItem onClick={() => remove(row.name)}>Delete</MenuItem>,
    });
    expect(fireEvent.contextMenu(screen.getByText("Bo"), { button: 2 })).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();

    expect(fireEvent.contextMenu(screen.getByText("Adam"), { button: 2 })).toBe(false);
    expect(screen.getByRole("menu", { name: "Row actions: Adam" })).toBeTruthy();
    expect(bodyRows()[1]!.hasAttribute("data-menu-open")).toBe(true);
    // The menu itself is not a part of the row, though React says so.
    fireEvent.click(screen.getByRole("menu"));
    fireEvent.contextMenu(screen.getByText("Cleo"), { button: 2 });
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    click("Delete", "menuitem");
    expect(remove).toHaveBeenCalledWith("Cleo");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("does not take a click in a popover of a row for a click on the row", () => {
    const onRowClick = vi.fn();
    const about: DataTableColumnDef<Person> = {
      id: "about",
      header: "About",
      cell: (row) => createPortal(<p>About {row.name}</p>, document.body),
    };
    setup({ onRowClick, columns: [...columns, about] });
    fireEvent.click(screen.getByText("About Bo"));
    expect(onRowClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Bo"));
    expect(onRowClick).toHaveBeenCalledOnce();
  });

  it("exports every matching row, not only this page", async () => {
    const create = vi.fn<(blob: Blob) => string>(() => "blob:x");
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }));
    const save = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    setup({ data: many, showExport: true, defaultState: { hidden: ["team"] } });
    click("Export");
    expect(save).toHaveBeenCalledOnce();
    const text = await create.mock.lastCall![0].text();
    expect(text.split("\r\n")).toHaveLength(31);
    expect(text).toContain("Name,Age\r\nPerson 1,0");
    vi.unstubAllGlobals();
    save.mockRestore();
  });

  it("speaks other languages", () => {
    setup({ showSearch: true, labels: { search: "Zoeken", pagination: { pageSize: "Rijen per pagina" } } });
    expect(screen.getByRole("searchbox", { name: "Zoeken" })).toBeTruthy();
    expect(screen.getByText("Rijen per pagina")).toBeTruthy();
  });
});
