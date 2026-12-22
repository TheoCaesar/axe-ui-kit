import { Component, computed, effect, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  DATA_TABLE_SIZES,
  DATA_TABLE_VARIANTS,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableState,
} from "@axe-ui/core";
import { AxeAvatar } from "../avatar/avatar";
import { AxeBadge } from "../badge/badge";
import { AxeButton } from "../button/button";
import { AXE_DATA_TABLE, AxeDataTable } from "./data-table";

interface Person {
  id: string;
  name: string;
  email: string;
  team: string;
  city: string;
  status: "active" | "invited" | "blocked";
  salary: number;
  started: string;
}

const FIRST = [
  "Zoë",
  "Noah",
  "Amina",
  "Liam",
  "Yuki",
  "Priya",
  "Tomás",
  "Ingrid",
  "Kwame",
  "Sofia",
  "Omar",
  "Chloé",
];
const LAST = ["Jansen", "Okafor", "Silva", "Müller", "Tanaka", "Patel", "Larsen", "Rossi", "Haddad", "Novak"];
const TEAMS = ["Design", "Engineering", "Marketing", "Sales", "Support"];
const CITIES = ["Amsterdam", "Lagos", "Lisbon", "Berlin", "Osaka", "Mumbai"];
const STATUSES = ["active", "active", "active", "invited", "blocked"] as const;

function makePeople(count: number): Person[] {
  return Array.from({ length: count }, (_, i) => {
    const first = FIRST[i % FIRST.length]!;
    const last = LAST[(i * 7) % LAST.length]!;
    return {
      id: `${i + 1}`,
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      team: TEAMS[(i * 3) % TEAMS.length]!,
      city: CITIES[(i * 5) % CITIES.length]!,
      status: STATUSES[(i * 2) % STATUSES.length]!,
      salary: 38_000 + ((i * 7919) % 60) * 1000,
      started: `20${15 + (i % 11)}-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
    };
  });
}
const people = makePeople(57);

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const columns: DataTableColumn<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  { id: "city", header: "City", filter: "select" },
  { id: "status", header: "Status", filter: "select" },
  { id: "started", header: "Started", filter: "date" },
  {
    id: "salary",
    header: "Salary",
    align: "end",
    filter: "number",
    aggregate: "sum",
    sortDescFirst: true,
    format: (value) => euro.format(value),
  },
];
/** Without filters, for the simple stories. */
const plainColumns = columns.map((column) => ({ ...column, filter: undefined }));

const imports = [AXE_DATA_TABLE, AxeAvatar, AxeBadge, AxeButton];
const status = `
  <ng-template axeTableCell="status" let-row>
    <span
      axeBadge
      variant="subtle"
      [color]="{ active: 'success', invited: 'info', blocked: 'danger' }[row.status]"
    >{{ row.status }}</span>
  </ng-template>`;

type Args = Record<string, unknown>;
/** A table with these inputs (all from `args`) and templates in it. */
const table = (args: Args, templates = "", props: Args = {}) => ({
  props: { ...args, ...props },
  moduleMetadata: { imports },
  template: `
    <axe-data-table ${Object.keys(args)
      .map((name) => `[${name}]="${name}"`)
      .join(" ")}>${status}${templates}</axe-data-table>`,
});

const meta: Meta<Args> = {
  title: "Components/DataTable",
  component: AxeDataTable,
  parameters: { layout: "padded" },
  args: {
    ariaLabel: "People",
    columns: plainColumns,
    data: people,
    variant: "outline",
    size: "md",
    striped: false,
    gridLines: false,
    hover: true,
    sortable: true,
    pagination: true,
    loading: false,
  },
  argTypes: {
    variant: { control: "inline-radio", options: DATA_TABLE_VARIANTS },
    size: { control: "inline-radio", options: DATA_TABLE_SIZES },
    selection: { control: "inline-radio", options: ["none", "single", "multiple"] },
    columns: { control: false },
    data: { control: false },
  },
  render: (args) => table(args),
};

export default meta;
type Story = StoryObj<Args>;

const getRowLabel = (row: Person) => row.name;

export const Basic: Story = {};
export const Plain: Story = { args: { variant: "plain" } };
export const Striped: Story = { args: { striped: true } };
export const GridLines: Story = { args: { gridLines: true } };
export const Compact: Story = { args: { size: "sm" } };
export const Roomy: Story = { args: { size: "lg" } };
export const Caption: Story = { args: { caption: "Everybody who works here" } };

/** Everything at once. Shift+click on a header sorts on a second column. */
export const Everything: Story = {
  args: {
    columns,
    selection: "multiple",
    showSearch: true,
    showColumns: true,
    showDensity: true,
    showExport: true,
    showTotals: true,
    columnMenu: true,
    resizable: true,
    reorderable: true,
    pinnable: true,
    groupable: true,
    maxHeight: 480,
    getRowLabel,
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template axeTableToolbar><button axeButton size="sm">Invite</button></ng-template>
      <ng-template axeTableBulkActions let-ids="ids">
        <button axeButton size="sm" variant="danger">Remove {{ ids.length }}</button>
      </ng-template>`,
    ),
};

export const Filters: Story = { args: { columns, showSearch: true } };
export const FilterRow: Story = { args: { columns, filterDisplay: "row", showSearch: true } };

export const SelectRows: Story = {
  args: {
    selection: "multiple",
    getRowLabel,
    isRowSelectable: (row: Person) => row.status !== "blocked",
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template axeTableBulkActions let-rows>
        <button axeButton size="sm">Mail {{ rows[0]?.name }}…</button>
      </ng-template>`,
    ),
};
export const SelectOne: Story = { args: { selection: "single", getRowLabel } };

export const Details: Story = {
  args: { hasDetail: (row: Person) => row.status !== "blocked" },
  render: (args) =>
    table(
      args,
      `
      <ng-template axeTableDetail let-row>
        <p style="margin: 0">
          {{ row.name }} works in {{ row.city }} and can be reached at
          <a [href]="'mailto:' + row.email">{{ row.email }}</a>.
        </p>
      </ng-template>`,
    ),
};

export const Grouped: Story = {
  args: {
    groupable: true,
    columnMenu: true,
    showTotals: true,
    selection: "multiple",
    state: { groupBy: ["team"], sort: [{ id: "salary", direction: "desc" }] },
  },
};

interface FileRow {
  id: string;
  name: string;
  size: number;
  children?: FileRow[];
}
const files: FileRow[] = [
  {
    id: "src",
    name: "src",
    size: 96,
    children: [
      {
        id: "src/app",
        name: "app",
        size: 64,
        children: [{ id: "src/app/main.ts", name: "main.ts", size: 64 }],
      },
      { id: "src/index.html", name: "index.html", size: 32 },
    ],
  },
  { id: "docs", name: "docs", size: 12, children: [{ id: "docs/intro.md", name: "intro.md", size: 12 }] },
  { id: "README.md", name: "README.md", size: 4 },
];
export const Tree: Story = {
  args: {
    ariaLabel: "Files",
    columns: [
      { id: "name", header: "Name" },
      { id: "size", header: "Size", align: "end", format: (size: number) => `${size} kB` },
    ],
    data: files,
    getSubRows: (row: FileRow) => row.children,
    state: { expanded: ["src"] },
    pagination: false,
    showSearch: true,
  },
};

/** Scroll sideways: the first and the last column stay. */
export const PinnedColumns: Story = {
  args: {
    pinnable: true,
    columnMenu: true,
    selection: "multiple",
    columns: plainColumns.map((column) => ({ ...column, minWidth: 220 })),
    state: { pinned: { start: ["name"], end: ["salary"] } },
  },
  render: (args) => {
    const story = table(args);
    return { ...story, template: `<div style="max-width: 44rem">${story.template}</div>` };
  },
};

/** Drag the line between two headers, or use the arrow keys on it. Drag a header to move the column. */
export const ResizeAndReorder: Story = { args: { resizable: true, reorderable: true, columnMenu: true } };

const headerGroups: Record<string, string> = {
  team: "Work",
  city: "Work",
  status: "Contract",
  started: "Contract",
  salary: "Contract",
};
export const HeaderGroups: Story = {
  args: {
    columns: plainColumns.map((column) => ({ ...column, headerGroup: headerGroups[column.id] })),
    gridLines: true,
  },
};

const thousands = makePeople(10_000);
/** 10,000 rows, of which only the ones in view are drawn. */
export const TenThousandRows: Story = {
  args: { data: thousands, columns, virtual: true, pagination: false, maxHeight: 480, showSearch: true },
};

export const CustomCells: Story = {
  args: {
    columns: [
      ...plainColumns.slice(0, 4),
      { id: "actions", header: "Actions", align: "end", sortable: false, searchable: false },
    ],
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template axeTableCell="name" let-row>
        <span style="display: flex; align-items: center; gap: 0.75rem">
          <axe-avatar [name]="row.name" size="sm" />{{ row.name }}
        </span>
      </ng-template>
      <ng-template axeTableCell="actions">
        <button axeButton size="sm" variant="ghost">Edit</button>
      </ng-template>`,
    ),
};

export const Loading: Story = { args: { loading: true, data: [] } };
export const LoadingMore: Story = { args: { loading: true } };
export const Empty: Story = {
  args: { data: [] },
  render: (args) =>
    table(args, `<ng-template axeTableEmpty>Nobody here yet. Invite your first colleague.</ng-template>`),
};
export const Failed: Story = { args: { data: [], error: "Could not load the people." } };

@Component({
  selector: "story-server-table",
  imports: [AXE_DATA_TABLE],
  template: `
    <axe-data-table
      ariaLabel="People"
      manual
      showSearch
      [columns]="columns"
      [data]="answer()?.rows ?? []"
      [rowCount]="answer()?.total ?? 0"
      [loading]="loading()"
      [(state)]="state"
    />
  `,
})
class ServerTable {
  readonly columns = plainColumns;
  readonly state = signal<Partial<DataTableState>>({ page: 1, pageSize: 10 });
  readonly answer = signal<{ rows: Person[]; total: number; for: object } | null>(null);
  readonly loading = computed(() => this.answer()?.for !== this.state());

  constructor() {
    effect((onCleanup) => {
      const state = this.state();
      const timer = setTimeout(() => {
        const query = (state.search ?? "").toLowerCase();
        const found = people.filter((row) => row.name.toLowerCase().includes(query));
        const sort = state.sort?.[0];
        const key = sort?.id as keyof Person | undefined;
        if (key) found.sort((a, b) => (a[key] < b[key] ? -1 : 1) * (sort?.direction === "desc" ? -1 : 1));
        const size = state.pageSize ?? 10;
        const from = ((state.page ?? 1) - 1) * size;
        this.answer.set({ rows: found.slice(from, from + size), total: found.length, for: state });
      }, 600);
      onCleanup(() => clearTimeout(timer));
    });
  }
}

/** The server sorts, searches and pages. Here a timer plays the server. */
export const FromServer: Story = {
  render: () => ({
    moduleMetadata: { imports: [ServerTable] },
    template: `<story-server-table />`,
  }),
};

const dutchHeaders: Record<string, string> = {
  name: "Naam",
  team: "Team",
  city: "Stad",
  status: "Status",
  started: "Begonnen",
  salary: "Salaris",
};
const dutch: Partial<DataTableLabels> = {
  search: "Zoeken",
  columns: "Kolommen",
  noResults: "Niets gevonden",
  clearFilters: "Filters wissen",
  clearFilter: "Wissen",
  filter: (column) => `Filter op ${column}`,
  filterFrom: "Vanaf",
  filterTo: "Tot en met",
  selected: (count) => `${count} geselecteerd`,
  selectAllMatching: (count) => `Alle ${count} selecteren`,
  clearSelection: "Selectie wissen",
  results: (count) => `${count} resultaten`,
  pagination: {
    pageSize: "Rijen per pagina",
    range: (from, to, total) => `${from} t/m ${to} van ${total}`,
  },
};
/** Dutch. */
export const TranslatedDutch: Story = {
  args: {
    ariaLabel: "Mensen",
    columns: columns.map((column) => ({ ...column, header: dutchHeaders[column.id] })),
    showSearch: true,
    showColumns: true,
    selection: "multiple",
    locale: "nl-NL",
    labels: dutch,
  },
};
