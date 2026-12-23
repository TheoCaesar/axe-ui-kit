import { describe, expect, it } from "vitest";
import { resolveDataTableState } from "./data-table";
import { createDataTableEngine, type DataTableEngineInput } from "./engine";
import type { DataTableColumn, DataTableState } from "./types";

/** Everything an engine must do. If TanStack is ever replaced, the new one has to pass these too. */

interface Person {
  id: string;
  name: string;
  team: string | null;
  age: number | null;
  children?: Person[];
}
const people: Person[] = [
  { id: "a", name: "Zoë", team: "Design", age: 30 },
  { id: "b", name: "Item 10", team: "Sales", age: null },
  { id: "c", name: "Item 9", team: "Sales", age: 50 },
  { id: "d", name: "adam", team: null, age: 20 },
];
const columns: DataTableColumn<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  { id: "age", header: "Age", filter: "number", aggregate: "sum" },
];

function setup(state: Partial<DataTableState> = {}, extra: Partial<DataTableEngineInput<Person>> = {}) {
  const engine = createDataTableEngine<Person>();
  const run = (next: Partial<DataTableState>, more: Partial<DataTableEngineInput<Person>> = {}) =>
    engine.compute({
      data: people,
      columns,
      state: resolveDataTableState(next),
      getRowId: (row) => row.id,
      pagination: true,
      manual: false,
      ...extra,
      ...more,
    });
  return { run, result: run(state) };
}
const ids = (result: { rows: Array<{ id: string }> }) => result.rows.map((row) => row.id).join(" ");

describe("data table engine", () => {
  it("shows the rows as they are", () => {
    const { result } = setup();
    expect(ids(result)).toBe("a b c d");
    expect(result).toMatchObject({ total: 4, page: 1, pageCount: 1 });
  });

  it("sorts text with numbers in it, without minding capitals", () => {
    expect(ids(setup({ sort: [{ id: "name", direction: "asc" }] }).result)).toBe("d c b a");
    expect(ids(setup({ sort: [{ id: "name", direction: "desc" }] }).result)).toBe("a b c d");
  });

  it("puts rows without a value last in both directions", () => {
    expect(ids(setup({ sort: [{ id: "age", direction: "asc" }] }).result)).toBe("d a c b");
    expect(ids(setup({ sort: [{ id: "age", direction: "desc" }] }).result)).toBe("c a d b");
  });

  it("sorts on more columns, and with your own compare", () => {
    const sort = [
      { id: "team", direction: "desc" },
      { id: "name", direction: "asc" },
    ] as const;
    expect(ids(setup({ sort }).result)).toBe("c b a d");
    const byLength = [{ ...columns[0]!, compare: (a: string, b: string) => a.length - b.length }];
    expect(ids(setup({ sort: [{ id: "name", direction: "asc" }] }, { columns: byLength }).result)).toBe(
      "a d c b",
    );
  });

  it("searches without minding accents, and not in hidden columns", () => {
    const { run } = setup();
    expect(ids(run({ search: " zoe " }))).toBe("a");
    expect(ids(run({ search: "sales" }))).toBe("b c");
    expect(ids(run({ search: "sales", hidden: ["team"] }))).toBe("");
    expect(ids(run({ search: "sales" }))).toBe("b c");
    expect(ids(run({}))).toBe("a b c d");
  });

  it("filters, and combines filters", () => {
    const { run } = setup();
    expect(ids(run({ filters: { age: { min: 30 } } }))).toBe("a c");
    expect(ids(run({ filters: { team: ["Sales", "Design"], age: { max: 30 } } }))).toBe("a");
    expect(ids(run({ filters: { name: "ITEM", unknown: "x" } }))).toBe("b c");
    expect(run({ filters: { name: "ITEM" } }).matching.map((row) => row.id)).toEqual(["b", "c"]);
  });

  it("cuts out a page and corrects one that doesn't exist", () => {
    const { run } = setup();
    expect(ids(run({ pageSize: 3, page: 2 }))).toBe("d");
    const last = run({ pageSize: 3, page: 9 });
    expect(ids(last)).toBe("d");
    expect(last).toMatchObject({ page: 2, pageCount: 2, total: 4 });
    expect(last.matching).toHaveLength(4);
    expect(ids(run({ pageSize: 3 }, { pagination: false }))).toBe("a b c d");
  });

  it("groups, sorts groups by their total and opens them", () => {
    const { run } = setup();
    const closed = run({ groupBy: ["team"], sort: [{ id: "age", direction: "desc" }] });
    expect(closed.rows.map((row) => row.group?.leaves.length)).toEqual([2, 1, 1]);
    expect(closed.rows[0]!.original.team).toBe("Sales");
    const [sales] = closed.rows;
    const open = run({
      groupBy: ["team"],
      sort: [{ id: "age", direction: "desc" }],
      expanded: [sales!.id],
      pageSize: 1,
    });
    // An open group doesn't push rows to the next page.
    expect(ids(open)).toBe(`${sales!.id} c b`);
    expect(open.rows.map((row) => row.depth)).toEqual([0, 1, 1]);
    expect(open).toMatchObject({ total: 3, pageCount: 3 });
    expect(open.matching).toHaveLength(4);
    expect(run({ groupBy: ["team"], expanded: "all" }).rows).toHaveLength(7);
    // Back to normal afterwards.
    expect(run({}).rows.map((row) => row.depth)).toEqual([0, 0, 0, 0]);
  });

  it("groups on two levels", () => {
    const { rows } = setup({ groupBy: ["team", "name"], expanded: "all" }).result;
    expect(rows.slice(0, 3).map((row) => row.depth)).toEqual([0, 1, 2]);
    expect(rows[1]!.group).toMatchObject({ columnId: "name" });
  });

  it("shows trees, and keeps the parents of a match", () => {
    const tree: Person[] = [
      { id: "p", name: "Parent", team: null, age: 1, children: [people[0]!, people[3]!] },
      { id: "q", name: "Other", team: null, age: 2 },
    ];
    const { run } = setup({}, { data: tree, getSubRows: (row) => row.children });
    expect(ids(run({}))).toBe("p q");
    expect(run({}).rows.map((row) => row.hasChildren)).toEqual([true, false]);
    expect(ids(run({ expanded: ["p"], sort: [{ id: "name", direction: "asc" }] }))).toBe("q p d a");
    expect(ids(run({ expanded: "all", search: "adam" }))).toBe("p d");
    // A tree has levels already, so grouping is ignored.
    expect(ids(run({ groupBy: ["team"] }))).toBe("p q");
  });

  it("leaves the work to the server", () => {
    const { result } = setup(
      {
        sort: [{ id: "name", direction: "asc" }],
        search: "nothing",
        page: 3,
        pageSize: 4,
      },
      { manual: true, rowCount: 40 },
    );
    expect(ids(result)).toBe("a b c d");
    expect(result).toMatchObject({ total: 40, page: 3, pageCount: 10 });
    const paging = setup({ sort: [{ id: "name", direction: "asc" }] }, { manual: ["page"], rowCount: 40 });
    expect(ids(paging.result)).toBe("d c b a");
  });

  it("follows new data and new columns", () => {
    const { run } = setup({ sort: [{ id: "age", direction: "asc" }] });
    const sort = [{ id: "age", direction: "asc" }] as const;
    expect(ids(run({ sort }, { data: people.slice(0, 2) }))).toBe("a b");
    const other = [{ id: "age", header: "Age", accessor: (row: Person) => -(row.age ?? 0) }];
    expect(ids(run({ sort: [...sort] }, { columns: other }))).toBe("c a d b");
    expect(run({}, { data: [] })).toMatchObject({ rows: [], total: 0, pageCount: 1 });
  });

  // Takes under 0.1 s. The limit is wide on purpose, as a busy computer can be 30 times slower. It is there to catch work
  // that grows much faster than the number of rows.
  it("is quick enough for 10,000 rows", { timeout: 30_000 }, () => {
    const many = Array.from({ length: 10_000 }, (_, i) => ({
      ...people[i % 4]!,
      id: `${i}`,
      name: `Name ${i}`,
    }));
    const { run } = setup({}, { data: many });
    const start = performance.now();
    run({ search: "99", sort: [{ id: "name", direction: "desc" }] });
    expect(performance.now() - start).toBeLessThan(10_000);
  });
});
