import {
  DATA_TABLE_PAGINATION_POSITIONS,
  DATA_TABLE_SIZES,
  DATA_TABLE_VARIANTS,
  PAGINATION_ALIGNMENTS,
  type ButtonColor,
  type DataTableOptions,
  type DataTableState,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../menu/menu";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "../popover/popover";
import { Tooltip } from "../tooltip/tooltip";
import { PathIcon } from "../utils/icon";
import { DataTable, type DataTableColumnDef, type DataTableProps } from "./data-table";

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
const statusColors = { active: "success", invited: "info", blocked: "danger" } as const;

const columns: DataTableColumnDef<Person>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "team", header: "Team", filter: "select" },
  { id: "city", header: "City", filter: "select" },
  {
    id: "status",
    header: "Status",
    filter: "select",
    cell: (row) => (
      <Badge variant="subtle" color={statusColors[row.status]}>
        {row.status}
      </Badge>
    ),
  },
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

const meta = {
  title: "Components/DataTable",
  component: DataTable<Person>,
  parameters: { layout: "padded" },
  args: {
    "aria-label": "People",
    columns: plainColumns,
    data: people,
    variant: "outline",
    size: "md",
    striped: false,
    gridLines: false,
    hover: true,
    sortable: true,
    pagination: true,
    paginationPosition: "bottom",
    paginationAlign: "start",
    scrollBody: false,
    loading: false,
    // Enough rows to need scrolling, so the `scrollBody` switch shows what it does.
    defaultState: { pageSize: 25 },
    // Here, so every story in which you can select rows has something to do with them. See the Actions panel.
    bulkActions: ({ ids }) => (
      <Button size="sm" onClick={() => action("Send mail")(ids)}>
        Send mail
      </Button>
    ),
  },
  argTypes: {
    bulkActions: { control: false },
    variant: { control: "inline-radio", options: DATA_TABLE_VARIANTS },
    size: { control: "inline-radio", options: DATA_TABLE_SIZES },
    paginationPosition: { control: "inline-radio", options: DATA_TABLE_PAGINATION_POSITIONS },
    paginationAlign: { control: "inline-radio", options: PAGINATION_ALIGNMENTS },
    scrollBody: { control: "boolean" },
    selection: { control: "inline-radio", options: ["none", "single", "multiple"] },
    columns: { control: false },
    data: { control: false },
  },
} satisfies Meta<DataTableProps<Person>>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The controls for how a table looks, for stories with a table of their own. */
function getLook(args: DataTableOptions): DataTableOptions {
  const { variant, size, striped, gridLines, hover, scrollBody, paginationPosition, paginationAlign } = args;
  return { variant, size, striped, gridLines, hover, scrollBody, paginationPosition, paginationAlign };
}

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
    scrollBody: true,
    getRowLabel: (row) => row.name,
    toolbar: (
      <Button size="sm" onClick={() => action("Invite")()}>
        Invite
      </Button>
    ),
    bulkActions: ({ ids }) => (
      <Button size="sm" variant="danger" onClick={() => action("Remove")(ids)}>
        Remove {ids.length}
      </Button>
    ),
  },
};

/**
 * Only the rows scroll. Not a variant of its own: `scrollBody` is a switch in the controls of every story. The search field, header, totals and pagination stay in view, and the table is never higher
 * than the window.
 */
export const ScrollBody: Story = {
  args: {
    columns,
    scrollBody: true,
    showSearch: true,
    showTotals: true,
    selection: "multiple",
    getRowLabel: (row) => row.name,
    paginationAlign: "split",
    defaultState: { pageSize: 50 },
  },
};
/** `scrollBody="parent"`: at most as high as what is around it, such as a panel of a dashboard. */
export const ScrollInParent: Story = {
  argTypes: { scrollBody: { control: "inline-radio", options: [false, true, "parent"] } },
  args: { scrollBody: "parent", paginationAlign: "split", defaultState: { pageSize: 25 } },
  render: (args) => (
    <div style={{ height: "22rem" }}>
      <DataTable {...args} />
    </div>
  ),
};
/** Above the rows, below them or both. "split" uses the full width. Try the other places in the controls. */
export const PaginationPlace: Story = {
  args: { paginationPosition: "both", paginationAlign: "split" },
};

/**
 * Click a name for a popover, "⋯" for a menu, or right-click anywhere in a row. They lie on top of everything, so the
 * scrolling rows don't cut them off. They move along with their row, and hide when it scrolls out of view.
 */
export const MenusAndPopovers: Story = {
  args: {
    scrollBody: true,
    paginationAlign: "split",
    defaultState: { pageSize: 25 },
    getRowLabel: (row) => row.name,
    rowMenu: (row) => <PersonItems person={row} />,
    columns: [
      {
        id: "name",
        header: "Name",
        cell: (row) => (
          <Popover>
            <PopoverTrigger size="sm" variant="ghost">
              {row.name}
            </PopoverTrigger>
            <PopoverContent size="sm" placement="right" arrow>
              <PopoverTitle>{row.name}</PopoverTitle>
              <PopoverDescription>
                {row.team} in {row.city}, {row.email}
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        ),
      },
      ...plainColumns.slice(1),
      {
        id: "actions",
        header: "Actions",
        actions: true,
        cell: (row) => (
          <Menu>
            <MenuTrigger asChild>
              <Button iconOnly size="sm" variant="ghost" aria-label={`More actions for ${row.name}`}>
                ⋯
              </Button>
            </MenuTrigger>
            <MenuContent size="sm" placement="bottom-end">
              <PersonItems person={row} />
            </MenuContent>
          </Menu>
        ),
      },
    ],
  },
};
/** The same items for the button and for the right-click. */
function PersonItems({ person }: { person: Person }) {
  return (
    <>
      <MenuItem onClick={() => action("Edit")(person.name)}>Edit</MenuItem>
      <MenuItem onClick={() => action("Send mail")(person.name)}>Send mail</MenuItem>
      <MenuSeparator />
      <MenuItem color="danger" onClick={() => action("Delete")(person.name)}>
        Delete
      </MenuItem>
    </>
  );
}

export const Filters: Story = { args: { columns, showSearch: true } };
export const FilterRow: Story = { args: { columns, filterDisplay: "row", showSearch: true } };

export const SelectRows: Story = {
  args: {
    selection: "multiple",
    getRowLabel: (row) => row.name,
    isRowSelectable: (row) => row.status !== "blocked",
  },
};
/** Actions work for one row too. Leave out `bulkActions` when choosing a row is all there is to do, as in a form. */
export const SelectOne: Story = { args: { selection: "single", getRowLabel: (row) => row.name } };

export const Details: Story = {
  args: {
    renderDetail: (row) => (
      <p style={{ margin: 0 }}>
        {row.name} works in {row.city} and can be reached at <a href={`mailto:${row.email}`}>{row.email}</a>.
      </p>
    ),
    hasDetail: (row) => row.status !== "blocked",
  },
};

export const Grouped: Story = {
  args: {
    groupable: true,
    columnMenu: true,
    showTotals: true,
    selection: "multiple",
    defaultState: {
      pageSize: 25,
      groupBy: ["team"],
      sort: [{ id: "salary", direction: "desc" }],
      expanded: ["team:Design"],
    },
  },
};

/**
 * Modes can be combined: stripes, details, grouping, pinned columns, totals and selecting in one table. Switch on `scrollBody`
 * and only the rows scroll. Two pairs can't: `virtual` is off with details, and a tree isn't grouped.
 */
export const Combined: Story = {
  args: {
    striped: true,
    groupable: true,
    pinnable: true,
    columnMenu: true,
    showTotals: true,
    selection: "multiple",
    getRowLabel: (row) => row.name,
    renderDetail: Details.args!.renderDetail,
    columns: plainColumns.map((column) => ({ ...column, minWidth: 180 })),
    defaultState: {
      pageSize: 25,
      groupBy: ["team"],
      pinned: { start: ["name"], end: ["salary"] },
      expanded: ["team:Design", "1"],
    },
  },
  render: (args) => (
    <div style={{ maxWidth: "48rem" }}>
      <DataTable {...args} />
    </div>
  ),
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
const fileColumns: DataTableColumnDef<FileRow>[] = [
  { id: "name", header: "Name" },
  { id: "size", header: "Size", align: "end", format: (size) => `${size} kB` },
];
export const Tree: Story = {
  render: (args) => (
    <DataTable
      {...getLook(args)}
      aria-label="Files"
      columns={fileColumns}
      data={files}
      getSubRows={(row) => row.children}
      defaultState={{ expanded: ["src"] }}
      pagination={false}
      showSearch
    />
  ),
};

/**
 * Several buttons per row, and which ones depends on the status: somebody who is invited can be invited again,
 * who is blocked can't be edited, and so on. The bar above the table changes all selected rows at once.
 */
export const RowActions: Story = {
  render: (args) => <PeopleWithActions {...args} />,
  args: { selection: "multiple", columns, getRowLabel: (row) => row.name },
};
/** People you can change, and a line that tells what happened. */
function usePeople() {
  const [rows, setRows] = useState(people);
  const [last, setLast] = useState("");
  const setStatus = (ids: readonly string[], status: Person["status"]) => {
    setRows((rows) => rows.map((row) => (ids.includes(row.id) ? { ...row, status } : row)));
    setLast(`${ids.length} now ${status}`);
  };
  const remove = (ids: readonly string[]) => {
    setRows((rows) => rows.filter((row) => !ids.includes(row.id)));
    setLast(`Deleted ${ids.length}`);
  };
  return { rows, last: <p role="status">Last action: {last || "–"}</p>, setLast, setStatus, remove };
}
function PeopleWithActions({ columns, ...props }: DataTableProps<Person>) {
  const { rows, last, setLast, setStatus, remove } = usePeople();

  const actions: DataTableColumnDef<Person> = {
    id: "actions",
    header: "Actions",
    actions: true,
    cell: (row) => (
      <>
        {row.status === "invited" ? (
          <Button size="sm" variant="secondary" onClick={() => setLast(`Invited ${row.name} again`)}>
            Resend
          </Button>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            disabled={row.status === "blocked"}
            onClick={() => setLast(`Edit ${row.name}`)}
          >
            Edit
          </Button>
        )}
        <Menu>
          <MenuTrigger asChild>
            <Button iconOnly size="sm" variant="ghost" aria-label={`More actions for ${row.name}`}>
              ⋯
            </Button>
          </MenuTrigger>
          <MenuContent size="sm" placement="bottom-end">
            <MenuItem onClick={() => setLast(`Mail ${row.name}`)}>Send mail</MenuItem>
            {row.status === "active" && (
              <MenuItem onClick={() => setStatus([row.id], "blocked")}>Block</MenuItem>
            )}
            {row.status === "blocked" && (
              <MenuItem onClick={() => setStatus([row.id], "active")}>Unblock</MenuItem>
            )}
            <MenuSeparator />
            <MenuItem color="danger" disabled={row.status === "active"} onClick={() => remove([row.id])}>
              {row.status === "invited" ? "Cancel invitation" : "Delete"}
            </MenuItem>
          </MenuContent>
        </Menu>
      </>
    ),
  };

  return (
    <>
      <DataTable
        {...props}
        columns={[...columns, actions]}
        data={rows}
        bulkActions={({ rows }) => {
          const idsOf = (status: Person["status"]) =>
            rows.filter((row) => row.status === status).map((row) => row.id);
          const active = idsOf("active");
          const blocked = idsOf("blocked");
          return (
            <>
              <Button size="sm" variant="secondary" onClick={() => setLast(`Mail ${rows.length}`)}>
                Send mail
              </Button>
              {blocked.length > 0 && (
                <Button size="sm" variant="secondary" onClick={() => setStatus(blocked, "active")}>
                  Unblock {blocked.length}
                </Button>
              )}
              <Button
                size="sm"
                variant="danger"
                disabled={active.length === 0}
                onClick={() => setStatus(active, "blocked")}
              >
                Block {active.length}
              </Button>
            </>
          );
        }}
      />
      {last}
    </>
  );
}

/** From any icon set; these are drawn on a grid of 24. */
const icons = {
  check: "M5 13l4 4L19 7",
  cross: "M6 6l12 12M18 6L6 18",
  edit: "M4 20h4L19 9l-4-4L4 16v4z",
  block: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M5.6 5.6l12.8 12.8",
  unlock: "M6 11h12v9H6zM9 11V7a3 3 0 0 1 5.8-1",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
};

/**
 * Icons and colours. An icon alone is short but not always clear, so each has a tooltip, which is also its name for
 * screen readers. In the bar for selected rows there is room for text as well. Never let only the colour tell what a
 * button does.
 */
export const IconActions: Story = {
  render: (args) => <PeopleWithIconActions {...args} />,
  args: { selection: "multiple", getRowLabel: (row) => row.name },
};
function PeopleWithIconActions({ columns, ...props }: DataTableProps<Person>) {
  const { rows, last, setLast, setStatus, remove } = usePeople();
  const button = (
    label: string,
    icon: keyof typeof icons,
    color: ButtonColor | undefined,
    run: () => void,
  ) => (
    <Tooltip content={label} relationship="label">
      <Button iconOnly size="sm" variant="ghost" color={color} onClick={run}>
        <PathIcon d={icons[icon]} />
      </Button>
    </Tooltip>
  );
  const actions: DataTableColumnDef<Person> = {
    id: "actions",
    header: "Actions",
    actions: true,
    cell: ({ id, name, status }) => (
      <>
        {status === "invited" && (
          <>
            {button(`Approve ${name}`, "check", "success", () => setStatus([id], "active"))}
            {button(`Reject ${name}`, "cross", "danger", () => remove([id]))}
          </>
        )}
        {status === "active" && (
          <>
            {button(`Edit ${name}`, "edit", undefined, () => setLast(`Edit ${name}`))}
            {button(`Block ${name}`, "block", "warning", () => setStatus([id], "blocked"))}
          </>
        )}
        {status === "blocked" && (
          <>
            {button(`Unblock ${name}`, "unlock", "success", () => setStatus([id], "active"))}
            {button(`Delete ${name}`, "bin", "danger", () => remove([id]))}
          </>
        )}
      </>
    ),
  };
  return (
    <>
      <DataTable
        {...props}
        columns={[...columns, actions]}
        data={rows}
        bulkActions={({ ids, rows }) => {
          const invited = rows.filter((row) => row.status === "invited").map((row) => row.id);
          const active = rows.filter((row) => row.status === "active").map((row) => row.id);
          return (
            <>
              <Button
                size="sm"
                color="success"
                disabled={invited.length === 0}
                onClick={() => setStatus(invited, "active")}
              >
                <PathIcon d={icons.check} /> Approve {invited.length}
              </Button>
              <Button
                size="sm"
                color="warning"
                disabled={active.length === 0}
                onClick={() => setStatus(active, "blocked")}
              >
                <PathIcon d={icons.block} /> Block {active.length}
              </Button>
              <Button size="sm" color="danger" onClick={() => remove(ids)}>
                <PathIcon d={icons.bin} /> Delete {ids.length}
              </Button>
            </>
          );
        }}
      />
      {last}
    </>
  );
}

/** Scroll sideways: the name and the buttons stay. Select rows for what can be done with all of them. */
export const PinnedColumns: Story = {
  render: (args) => (
    <div style={{ maxWidth: "44rem" }}>
      <PeopleWithActions {...args} />
    </div>
  ),
  args: {
    pinnable: true,
    columnMenu: true,
    selection: "multiple",
    getRowLabel: (row) => row.name,
    columns: plainColumns.map((column) => ({ ...column, minWidth: 180 })),
    defaultState: { pageSize: 25, pinned: { start: ["name"], end: ["actions"] } },
  },
};

/** Drag the line between two headers, or use the arrow keys on it. Drag a header to move the column. */
export const ResizeAndReorder: Story = { args: { resizable: true, reorderable: true, columnMenu: true } };

export const HeaderGroups: Story = {
  args: {
    columns: plainColumns.map((column) => ({
      ...column,
      headerGroup: {
        team: "Work",
        city: "Work",
        status: "Contract",
        started: "Contract",
        salary: "Contract",
      }[column.id],
    })),
    gridLines: true,
  },
};

const thousands = makePeople(10_000);
/** 10,000 rows, of which only the ones in view are drawn. So its rows always scroll, also with `scrollBody` off. */
export const TenThousandRows: Story = {
  args: { data: thousands, columns, virtual: true, pagination: false, scrollBody: true, showSearch: true },
};

export const CustomCells: Story = {
  args: {
    columns: [
      {
        id: "name",
        header: "Name",
        cell: (row) => (
          <span style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <Avatar name={row.name} size="sm" />
            {row.name}
          </span>
        ),
      },
      ...plainColumns.slice(1, 4),
      {
        id: "actions",
        header: "Actions",
        actions: true,
        cell: () => (
          <Button size="sm" variant="ghost">
            Edit
          </Button>
        ),
      },
    ],
  },
};

export const Loading: Story = { args: { loading: true, data: [] } };
export const LoadingMore: Story = { args: { loading: true } };
export const Empty: Story = { args: { data: [], empty: "Nobody here yet. Invite your first colleague." } };
export const Failed: Story = { args: { data: [], error: "Could not load the people." } };

/** The server sorts, searches and pages. Here a timer plays the server. */
export const FromServer: Story = {
  render: (args) => <ServerTable {...getLook(args)} />,
};
function ServerTable(look: DataTableOptions) {
  const [state, setState] = useState<Partial<DataTableState>>({ page: 1, pageSize: 25 });
  const [answer, setAnswer] = useState<{ rows: Person[]; total: number; for: object } | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      const query = (state.search ?? "").toLowerCase();
      const found = people.filter((row) => row.name.toLowerCase().includes(query));
      const sort = state.sort?.[0];
      const key = sort?.id as keyof Person | undefined;
      if (key) found.sort((a, b) => (a[key] < b[key] ? -1 : 1) * (sort?.direction === "desc" ? -1 : 1));
      const from = ((state.page ?? 1) - 1) * (state.pageSize ?? 10);
      setAnswer({ rows: found.slice(from, from + (state.pageSize ?? 10)), total: found.length, for: state });
    }, 600);
    return () => clearTimeout(timer);
  }, [state]);
  const rows = useMemo(() => answer?.rows ?? [], [answer]);
  return (
    <DataTable
      {...look}
      aria-label="People"
      columns={plainColumns}
      data={rows}
      manual
      rowCount={answer?.total ?? 0}
      loading={answer?.for !== state}
      state={state}
      onStateChange={setState}
      showSearch
    />
  );
}

/** Dutch. */
export const TranslatedDutch: Story = {
  args: {
    "aria-label": "Mensen",
    columns: columns.map((column) => ({
      ...column,
      header: {
        name: "Naam",
        team: "Team",
        city: "Stad",
        status: "Status",
        started: "Begonnen",
        salary: "Salaris",
      }[column.id]!,
    })),
    showSearch: true,
    showColumns: true,
    selection: "multiple",
    bulkActions: ({ ids }) => (
      <Button size="sm" onClick={() => action("Mail sturen")(ids)}>
        Mail sturen
      </Button>
    ),
    locale: "nl-NL",
    labels: {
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
    },
  },
};
