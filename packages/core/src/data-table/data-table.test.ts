import { describe, expect, it } from "vitest";
import { createDataTableEngine } from "./engine";
import {
  getAriaSort,
  getCellClassName,
  getColumnAbilities,
  getColumnViews,
  getDataTableClassName,
  getGroupCells,
  getHeaderGroups,
  getIdsBetween,
  getMoveTarget,
  getRowWindow,
  getSelectionState,
  getTableWidth,
  moveColumn,
  resetColumnWidth,
  resizeColumn,
  resolveDataTableState,
  selectRows,
  setFilter,
  setHidden,
  setPageSize,
  setPin,
  setSearch,
  toggleExpanded,
  toggleGroupBy,
  toggleSort,
} from "./data-table";
import type { DataTableColumn, DataTableOptions, DataTableState } from "./types";
import { aggregateColumn, getColumnText, getDataTableCsv, getFilterOptions, matchesFilter } from "./values";

type Row = Record<string, unknown>;
const columns: DataTableColumn<Row>[] = ["a", "b", "c", "d"].map((id) => ({ id, header: id.toUpperCase() }));
const state = (partial: Partial<DataTableState> = {}) => resolveDataTableState(partial);
const shown = (s: DataTableState) =>
  getColumnViews(columns, s)
    .map((view) => view.id)
    .join("");

describe("state", () => {
  it("sorts up, down and not at all, and goes back to page 1", () => {
    const one = toggleSort(state({ page: 4 }), { id: "a" });
    expect(one).toMatchObject({ page: 1, sort: [{ id: "a", direction: "asc" }] });
    const two = toggleSort(one, { id: "a" });
    expect(two.sort).toEqual([{ id: "a", direction: "desc" }]);
    expect(toggleSort(two, { id: "a" }).sort).toEqual([]);
    expect(toggleSort(two, { id: "b" }).sort).toEqual([{ id: "b", direction: "asc" }]);
    expect(toggleSort(two, { id: "b", sortDescFirst: true }, true).sort).toEqual([
      { id: "a", direction: "desc" },
      { id: "b", direction: "desc" },
    ]);
  });

  it("removes a filter that says nothing", () => {
    const filtered = setFilter(state({ page: 2 }), "a", "x");
    expect(filtered).toMatchObject({ page: 1, filters: { a: "x" } });
    expect(setFilter(filtered, "a", " ").filters).toEqual({});
    expect(setFilter(filtered, "a", { min: "" }).filters).toEqual({});
    expect(setFilter(filtered, "a", []).filters).toEqual({});
    expect(setSearch(state({ page: 2 }), "x").page).toBe(1);
  });

  it("keeps the first row in view when the page size changes", () => {
    expect(setPageSize(state({ page: 5, pageSize: 10 }), 25)).toMatchObject({ page: 2, pageSize: 25 });
  });

  it("selects", () => {
    expect(selectRows(state({ selected: ["1"] }), ["2", "1"], true).selected).toEqual(["1", "2"]);
    expect(selectRows(state({ selected: ["1", "2"] }), ["1"], false).selected).toEqual(["2"]);
    expect(selectRows(state({ selected: ["1"] }), ["2"], true, true).selected).toEqual(["2"]);
    expect(getIdsBetween(["1", "2", "3", "4"], "4", "2")).toEqual(["2", "3", "4"]);
    expect(getIdsBetween(["1", "2"], "gone", "2")).toEqual(["2"]);
    const selected = new Set(["1", "2"]);
    expect(getSelectionState([], selected)).toBe(false);
    expect(getSelectionState(["1", "2"], selected)).toBe(true);
    expect(getSelectionState(["1", "3"], selected)).toBe("indeterminate");
  });

  it("opens and closes rows, also after 'all'", () => {
    expect(toggleExpanded(state(), "1").expanded).toEqual(["1"]);
    expect(toggleExpanded(state({ expanded: ["1"] }), "1").expanded).toEqual([]);
    expect(toggleExpanded(state({ expanded: "all" }), "1", ["1", "2"]).expanded).toEqual(["2"]);
    expect(toggleGroupBy(state({ expanded: ["1"] }), "a")).toMatchObject({ groupBy: ["a"], expanded: [] });
  });
});

describe("columns", () => {
  it("hides, moves and pins", () => {
    expect(shown(state({ order: ["c", "gone"] }))).toBe("cabd");
    expect(shown(setHidden(state(), "b", true))).toBe("acd");
    expect(shown(moveColumn(state(), columns, "a", "c", "after"))).toBe("bcad");
    expect(shown(moveColumn(state(), columns, "d", "a", "before"))).toBe("dabc");
    const pinned = setPin(setPin(state(), "c", "start"), "a", "end");
    expect(shown(pinned)).toBe("cbda");
    expect(shown(moveColumn(pinned, columns, "d", "c", "before"))).toBe("dcba");
    expect(shown(setPin(pinned, "c", null))).toBe("bcda");
    expect(shown(state({ groupBy: ["a"] }))).toBe("bcd");
  });

  it("pins the checkboxes along with the first columns", () => {
    const views = getColumnViews(columns, state({ pinned: { start: ["b"], end: ["d"] } }), { select: true });
    expect(views.map((view) => [view.pin, view.pinEdge])).toEqual([
      ["start", false],
      ["start", true],
      [null, false],
      [null, false],
      ["end", true],
    ]);
    expect(views[1]!.style).toEqual({ "inset-inline-start": "var(--nexa-pin-1, 0px)" });
    expect(getMoveTarget(views, "a", -1)).toBeNull();
    expect(getMoveTarget(views, "a", 1)).toBe("c");
  });

  it("resizes within limits, and fixes the others", () => {
    const column = { id: "a", header: "A", minWidth: 80, maxWidth: 200 };
    const resized = resizeColumn(state(), column, 20, { a: 100, b: 120 });
    expect(resized.widths).toEqual({ a: 80, b: 120 });
    expect(resizeColumn(resized, column, 999).widths.a).toBe(200);
    expect(getTableWidth(getColumnViews(columns, resized), resized)).toBe("520px");
    expect(getTableWidth(getColumnViews(columns, state()), state())).toBeUndefined();
    expect(resetColumnWidth(resized, "a").widths).toEqual({ b: 120 });
  });

  it("shares headings between neighbours", () => {
    const grouped = columns.map((column, i) => ({
      ...column,
      headerGroup: i > 0 && i < 3 ? "X" : undefined,
    }));
    expect(getHeaderGroups(getColumnViews(grouped, state())).map(({ label, span }) => [label, span])).toEqual(
      [
        [undefined, 1],
        ["X", 2],
        [undefined, 1],
      ],
    );
    expect(getHeaderGroups(getColumnViews(columns, state()))).toEqual([]);
  });

  it("marks one sorted column and names the classes", () => {
    const sorted = state({
      sort: [
        { id: "a", direction: "desc" },
        { id: "b", direction: "asc" },
      ],
      density: "sm",
    });
    expect(getAriaSort(sorted, "a")).toBe("descending");
    expect(getAriaSort(sorted, "b")).toBeUndefined();
    expect(getDataTableClassName({ size: "lg", striped: true }, sorted)).toBe(
      "nexa-data-table nexa-data-table--outline nexa-data-table--sm nexa-data-table--striped nexa-data-table--hover nexa-data-table--sticky-header",
    );
  });

  it("keeps the header in view when only the rows scroll", () => {
    const state = resolveDataTableState();
    const classes = (options: DataTableOptions) => getDataTableClassName(options, state).split(" ");
    expect(classes({})).not.toContain("nexa-data-table--scroll-body");
    expect(classes({ scrollBody: true, stickyHeader: false })).toEqual(
      expect.arrayContaining(["nexa-data-table--scroll-body", "nexa-data-table--sticky-header"]),
    );
    expect(classes({ scrollBody: "parent" })).toContain("nexa-data-table--scroll-parent");
  });

  it("leaves a column with buttons out of all that is about data", () => {
    const actions: DataTableColumn<Row> = { id: "x", header: "Actions", actions: true, accessor: () => "z" };
    const all = { groupable: true, pinnable: true, resizable: true };
    expect(getColumnAbilities(actions, all)).toMatchObject({
      sort: false,
      group: false,
      pin: true,
      hide: true,
    });
    const view = getColumnViews([actions], state()).at(-1)!;
    expect(getCellClassName(view)).toBe("nexa-data-table__cell nexa-data-table__cell--end");
    const data = [{ a: "y" }];
    expect(getDataTableCsv([columns[0]!, actions], data)).toBe("A\r\ny");
    const found = createDataTableEngine<Row>().compute({
      data,
      columns: [columns[0]!, actions],
      state: state({ search: "z" }),
      getRowId: () => "1",
      pagination: true,
      manual: false,
    });
    expect(found.total).toBe(0);
  });

  it("spreads the name of a group over the columns without a total", () => {
    const withTotal = columns.map((column) =>
      column.id === "c" ? { ...column, aggregate: "sum" as const } : column,
    );
    const leaves = [{ c: 1 }, { c: 2 }].map((original, i) => ({ id: `${i}`, original }));
    const cells = getGroupCells(getColumnViews(withTotal, state(), { select: true }), {
      id: "g",
      original: leaves[0]!.original,
      depth: 0,
      hasChildren: true,
      expanded: false,
      group: { columnId: "x", leaves },
    });
    expect(cells.map(({ label, span, text }) => [label, span, text])).toEqual([
      [false, 1, ""],
      [true, 2, ""],
      [false, 1, "3"],
      [false, 1, ""],
    ]);
  });

  it("spreads the name of a group over columns pinned at the start, up to their edge", () => {
    const pinned = state({ pinned: { start: ["a"], end: ["d"] } });
    const cells = getGroupCells(getColumnViews(columns, pinned, { expand: true }), {
      id: "g",
      original: {},
      depth: 0,
      hasChildren: true,
      expanded: false,
      group: { columnId: "x", leaves: [] },
    });
    expect(cells.map(({ label, span, view }) => [label, span, view.pin, !!view.pinEdge])).toEqual([
      [true, 2, "start", true],
      [false, 1, null, false],
      [false, 1, null, false],
      [false, 1, "end", true],
    ]);
  });
});

describe("values", () => {
  const column = (extra: Partial<DataTableColumn<Row>> = {}) => ({ id: "v", header: "V", ...extra });

  it("filters dates by day and lists by any of their values", () => {
    const date = column({ filter: "date" });
    expect(matchesFilter(date, { v: "2026-12-22T15:30" }, { max: "2026-12-22" })).toBe(true);
    expect(matchesFilter(date, { v: new Date(2026, 11, 22, 23) }, { min: "2026-12-23" })).toBe(false);
    expect(matchesFilter(date, { v: null }, { min: "2026-12-23" })).toBe(false);
    expect(matchesFilter(column(), { v: ["x", "y"] }, ["y"])).toBe(true);
    expect(matchesFilter(column(), { v: true }, ["true"])).toBe(true);
    expect(matchesFilter(column({ filterFn: (v, f) => v === f }), { v: "a" }, "ab")).toBe(false);
  });

  it("finds the choices of a filter", () => {
    const format = (value: string) => value.toUpperCase();
    expect(getFilterOptions(column({ format }), [{ v: "b" }, { v: "a" }, { v: "b" }, { v: null }])).toEqual([
      { value: "a", label: "A" },
      { value: "b", label: "B" },
    ]);
    expect(getFilterOptions(column(), [{ v: ["y", "x"] }]).map(({ value }) => value)).toEqual(["x", "y"]);
  });

  it("adds up", () => {
    const rows = [{ v: 4 }, { v: 2 }, { v: null }, { v: 2 }];
    const total = (aggregate: DataTableColumn<Row>["aggregate"]) =>
      aggregateColumn(column({ aggregate }), rows);
    expect([total("sum"), total("min"), total("max"), total("count"), total("unique")]).toEqual([
      8, 2, 4, 3, 2,
    ]);
    expect(total("mean")).toBeCloseTo(8 / 3);
    expect(total((values) => values.length)).toBe(4);
    expect(aggregateColumn(column({ aggregate: "sum" }), [])).toBeUndefined();
  });

  it("writes a CSV that is safe to open", () => {
    const format = (value: unknown) => `€${String(value)}`;
    const csv = getDataTableCsv(
      [
        { id: "a", header: "Name, full" },
        { id: "b", header: "B", format },
      ],
      [
        { a: 'say "hi"', b: -5 },
        { a: "=HYPERLINK(1)", b: "x" },
      ],
    );
    expect(csv).toBe('"Name, full",B\r\n"say ""hi""",-5\r\n\'=HYPERLINK(1),€x');
    expect(getColumnText(column(), { v: ["a", "b"] })).toBe("a, b");
  });

  it("draws only the rows in view", () => {
    expect(getRowWindow({ scrollTop: 0, height: 480 }, 48, 1000)).toEqual({ start: 0, end: 19 });
    expect(getRowWindow({ scrollTop: 4800, height: 480 }, 48, 1000)).toEqual({ start: 92, end: 119 });
    expect(getRowWindow({ scrollTop: 99999, height: 480 }, 48, 20)).toMatchObject({ start: 1, end: 20 });
    expect(getRowWindow({ scrollTop: 0, height: 480 }, 48, 3)).toEqual({ start: 0, end: 3 });
  });
});
