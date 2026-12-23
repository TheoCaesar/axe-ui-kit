import { Component, Directive, booleanAttribute, computed, effect, input, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { action } from "storybook/actions";
import {
  DATA_TABLE_PAGINATION_POSITIONS,
  DATA_TABLE_SIZES,
  DATA_TABLE_VARIANTS,
  PAGINATION_ALIGNMENTS,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableOptions,
  type DataTableState,
} from "@nexa-ui/core";
import { NexaAvatar } from "../avatar/avatar";
import { NexaBadge } from "../badge/badge";
import { NexaButton } from "../button/button";
import { NEXA_MENU } from "../menu/menu";
import { NEXA_POPOVER } from "../popover/popover";
import { NexaTooltip } from "../tooltip/tooltip";
import { NEXA_DATA_TABLE, NexaDataTable } from "./data-table";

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

const imports = [NEXA_DATA_TABLE, NEXA_MENU, NEXA_POPOVER, NexaAvatar, NexaBadge, NexaButton];
const status = `
  <ng-template nexaTableCell="status" let-row>
    <span
      nexaBadge
      variant="subtle"
      [color]="{ active: 'success', invited: 'info', blocked: 'danger' }[row.status]"
    >{{ row.status }}</span>
  </ng-template>`;

type Args = Record<string, unknown>;
/** One button for the selected rows. What it would do is in the Actions panel. */
const bulkButton = (text: string, name = text, look = "") => `
  <ng-template nexaTableBulkActions let-ids="ids">
    <button nexaButton size="sm" ${look} (click)="action('${name}')(ids)">${text}</button>
  </ng-template>`;
/** A table with these inputs (all from `args`) and templates in it. */
const table = (args: Args, templates = "", bulk = bulkButton("Send mail")) => ({
  props: { ...args, action },
  moduleMetadata: { imports },
  template: `
    <nexa-data-table ${Object.keys(args)
      .map((name) => `[${name}]="${name}"`)
      .join(" ")}>${status}${templates}${bulk}</nexa-data-table>`,
});

const meta: Meta<Args> = {
  title: "Components/DataTable",
  component: NexaDataTable,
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
    paginationPosition: "bottom",
    paginationAlign: "start",
    scrollBody: false,
    loading: false,
    // Enough rows to need scrolling, so the `scrollBody` switch shows what it does.
    state: { pageSize: 25 },
  },
  argTypes: {
    variant: { control: "inline-radio", options: DATA_TABLE_VARIANTS },
    size: { control: "inline-radio", options: DATA_TABLE_SIZES },
    paginationPosition: { control: "inline-radio", options: DATA_TABLE_PAGINATION_POSITIONS },
    paginationAlign: { control: "inline-radio", options: PAGINATION_ALIGNMENTS },
    scrollBody: { control: "boolean" },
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
    scrollBody: true,
    getRowLabel,
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template nexaTableToolbar>
        <button nexaButton size="sm" (click)="action('Invite')()">Invite</button>
      </ng-template>`,
      bulkButton("Remove {{ ids.length }}", "Remove", 'variant="danger"'),
    ),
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
    getRowLabel,
    paginationAlign: "split",
    state: { pageSize: 50 },
  },
};
/** `scrollBody="parent"`: at most as high as what is around it, such as a panel of a dashboard. */
export const ScrollInParent: Story = {
  argTypes: { scrollBody: { control: "inline-radio", options: [false, true, "parent"] } },
  args: { scrollBody: "parent", paginationAlign: "split", state: { pageSize: 25 } },
  render: (args) => {
    const story = table(args);
    return { ...story, template: `<div style="height: 22rem">${story.template}</div>` };
  },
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
    state: { pageSize: 25 },
    getRowLabel,
    columns: [...plainColumns, { id: "actions", header: "Actions", actions: true }],
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template nexaTableCell="name" let-row>
        <button nexaButton size="sm" variant="ghost" [nexaPopoverTrigger]="about">{{ row.name }}</button>
        <nexa-popover #about size="sm" placement="right" arrow>
          <h3 nexaPopoverTitle>{{ row.name }}</h3>
          <p nexaPopoverDescription>{{ row.team }} in {{ row.city }}, {{ row.email }}</p>
        </nexa-popover>
      </ng-template>
      <ng-template nexaTableCell="actions" let-row>
        <button
          nexaButton
          iconOnly
          size="sm"
          variant="ghost"
          [nexaMenuTrigger]="more"
          [attr.aria-label]="'More actions for ' + row.name"
        >⋯</button>
        <nexa-menu #more size="sm" placement="bottom-end">
          <button nexaMenuItem (click)="action('Edit')(row.name)">Edit</button>
          <button nexaMenuItem (click)="action('Send mail')(row.name)">Send mail</button>
          <nexa-menu-separator />
          <button nexaMenuItem color="danger" (click)="action('Delete')(row.name)">Delete</button>
        </nexa-menu>
      </ng-template>
      <ng-template nexaTableRowMenu let-row>
        <button nexaMenuItem (click)="action('Edit')(row.name)">Edit</button>
        <button nexaMenuItem (click)="action('Send mail')(row.name)">Send mail</button>
        <nexa-menu-separator />
        <button nexaMenuItem color="danger" (click)="action('Delete')(row.name)">Delete</button>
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
};
/** Actions work for one row too. Leave out `nexaTableBulkActions` when choosing a row is all there is to do, as in a form. */
export const SelectOne: Story = { args: { selection: "single", getRowLabel } };

const detail = `
  <ng-template nexaTableDetail let-row>
    <p style="margin: 0">
      {{ row.name }} works in {{ row.city }} and can be reached at
      <a [href]="'mailto:' + row.email">{{ row.email }}</a>.
    </p>
  </ng-template>`;
export const Details: Story = {
  args: { hasDetail: (row: Person) => row.status !== "blocked" },
  render: (args) => table(args, detail),
};

export const Grouped: Story = {
  args: {
    groupable: true,
    columnMenu: true,
    showTotals: true,
    selection: "multiple",
    state: {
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
    getRowLabel,
    columns: plainColumns.map((column) => ({ ...column, minWidth: 180 })),
    state: {
      pageSize: 25,
      groupBy: ["team"],
      pinned: { start: ["name"], end: ["salary"] },
      expanded: ["team:Design", "1"],
    },
  },
  render: (args) => {
    const story = table(args, detail);
    return { ...story, template: `<div style="max-width: 48rem">${story.template}</div>` };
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

/** The controls for how a table looks, for stories with a table of their own: `look` holds all args. */
const lookInputs = `
      [variant]="look().variant"
      [size]="look().size"
      [striped]="look().striped"
      [gridLines]="look().gridLines"
      [hover]="look().hover"
      [scrollBody]="look().scrollBody"
      [paginationPosition]="look().paginationPosition"
      [paginationAlign]="look().paginationAlign"`;

/** People you can change, and what happened last. */
@Directive()
abstract class People {
  readonly columns = input<DataTableColumn<Person>[]>(columns);
  readonly look = input<DataTableOptions>({});
  readonly rows = signal(people);
  readonly last = signal("");
  readonly allColumns = computed<DataTableColumn<Person>[]>(() => [
    ...this.columns(),
    { id: "actions", header: "Actions", actions: true },
  ]);
  readonly colors = { active: "success", invited: "info", blocked: "danger" } as const;
  readonly getRowLabel = getRowLabel;

  idsOf(rows: Person[], status: Person["status"]): string[] {
    return rows.filter((row) => row.status === status).map((row) => row.id);
  }
  setStatus(ids: string[], status: Person["status"]): void {
    this.rows.update((rows) => rows.map((row) => (ids.includes(row.id) ? { ...row, status } : row)));
    this.last.set(`${ids.length} now ${status}`);
  }
  remove(ids: string[]): void {
    this.rows.update((rows) => rows.filter((row) => !ids.includes(row.id)));
    this.last.set(`Deleted ${ids.length}`);
  }
}

@Component({
  selector: "story-people-with-actions",
  imports: [NEXA_DATA_TABLE, NEXA_MENU, NexaBadge, NexaButton],
  template: `
    <nexa-data-table
      ariaLabel="People"
      selection="multiple"
      ${lookInputs}
      [columns]="allColumns()"
      [data]="rows()"
      [getRowLabel]="getRowLabel"
      [pinnable]="pinned()"
      [columnMenu]="pinned()"
      [state]="pinned() ? { pageSize: 25, pinned: { start: ['name'], end: ['actions'] } } : { pageSize: 25 }"
    >
      <ng-template nexaTableCell="status" let-row>
        <span nexaBadge variant="subtle" [color]="$any(colors)[row.status]">{{ row.status }}</span>
      </ng-template>

      <ng-template nexaTableCell="actions" let-row>
        @if (row.status === "invited") {
          <button
            nexaButton
            size="sm"
            variant="secondary"
            (click)="last.set('Invited ' + row.name + ' again')"
          >
            Resend
          </button>
        } @else {
          <button
            nexaButton
            size="sm"
            variant="secondary"
            [disabled]="row.status === 'blocked'"
            (click)="last.set('Edit ' + row.name)"
          >
            Edit
          </button>
        }
        <button
          nexaButton
          iconOnly
          size="sm"
          variant="ghost"
          [nexaMenuTrigger]="more"
          [attr.aria-label]="'More actions for ' + row.name"
        >
          ⋯
        </button>
        <nexa-menu #more size="sm" placement="bottom-end">
          <button nexaMenuItem (click)="last.set('Mail ' + row.name)">Send mail</button>
          @if (row.status === "active") {
            <button nexaMenuItem (click)="setStatus([row.id], 'blocked')">Block</button>
          }
          @if (row.status === "blocked") {
            <button nexaMenuItem (click)="setStatus([row.id], 'active')">Unblock</button>
          }
          <nexa-menu-separator />
          <button nexaMenuItem color="danger" [disabled]="row.status === 'active'" (click)="remove([row.id])">
            {{ row.status === "invited" ? "Cancel invitation" : "Delete" }}
          </button>
        </nexa-menu>
      </ng-template>

      <ng-template nexaTableBulkActions let-rows>
        @let active = idsOf(rows, "active");
        @let blocked = idsOf(rows, "blocked");
        <button nexaButton size="sm" variant="secondary" (click)="last.set('Mail ' + rows.length)">
          Send mail
        </button>
        @if (blocked.length > 0) {
          <button nexaButton size="sm" variant="secondary" (click)="setStatus(blocked, 'active')">
            Unblock {{ blocked.length }}
          </button>
        }
        <button
          nexaButton
          size="sm"
          variant="danger"
          [disabled]="active.length === 0"
          (click)="setStatus(active, 'blocked')"
        >
          Block {{ active.length }}
        </button>
      </ng-template>
    </nexa-data-table>
    <p role="status">Last action: {{ last() || "–" }}</p>
  `,
})
class PeopleWithActions extends People {
  readonly pinned = input(false, { transform: booleanAttribute });
}

/**
 * Several buttons per row, and which ones depends on the status: somebody who is invited can be invited again,
 * who is blocked can't be edited, and so on. The bar above the table changes all selected rows at once.
 */
export const RowActions: Story = {
  render: (look) => ({
    props: { look },
    moduleMetadata: { imports: [PeopleWithActions] },
    template: `<story-people-with-actions [look]="look" />`,
  }),
};

/** From any icon set; these are drawn on a grid of 24. */
const icons = {
  check: "M5 13l4 4L19 7",
  cross: "M6 6l12 12M18 6L6 18",
  edit: "M4 20h4L19 9l-4-4L4 16v4z",
  block: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M5.6 5.6l12.8 12.8",
  unlock: "M6 11h12v9H6zM9 11V7a3 3 0 0 1 5.8-1",
  bin: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
};
@Component({
  selector: "svg[storyIcon]",
  host: {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  },
  template: `<svg:path [attr.d]="icons[storyIcon()]" />`,
})
class StoryIcon {
  readonly storyIcon = input.required<keyof typeof icons>();
  readonly icons = icons;
}

@Component({
  selector: "story-people-with-icon-actions",
  imports: [NEXA_DATA_TABLE, NexaBadge, NexaButton, NexaTooltip, StoryIcon],
  template: `
    <nexa-data-table
      ariaLabel="People"
      selection="multiple"
      ${lookInputs}
      [columns]="allColumns()"
      [data]="rows()"
      [getRowLabel]="getRowLabel"
      [state]="{ pageSize: 25 }"
    >
      <ng-template nexaTableCell="status" let-row>
        <span nexaBadge variant="subtle" [color]="$any(colors)[row.status]">{{ row.status }}</span>
      </ng-template>

      <ng-template nexaTableCell="actions" let-row>
        @if (row.status === "invited") {
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            color="success"
            tooltipRelationship="label"
            [nexaTooltip]="'Approve ' + row.name"
            (click)="setStatus([row.id], 'active')"
          >
            <svg storyIcon="check"></svg>
          </button>
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            color="danger"
            tooltipRelationship="label"
            [nexaTooltip]="'Reject ' + row.name"
            (click)="remove([row.id])"
          >
            <svg storyIcon="cross"></svg>
          </button>
        } @else if (row.status === "active") {
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            tooltipRelationship="label"
            [nexaTooltip]="'Edit ' + row.name"
            (click)="last.set('Edit ' + row.name)"
          >
            <svg storyIcon="edit"></svg>
          </button>
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            color="warning"
            tooltipRelationship="label"
            [nexaTooltip]="'Block ' + row.name"
            (click)="setStatus([row.id], 'blocked')"
          >
            <svg storyIcon="block"></svg>
          </button>
        } @else {
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            color="success"
            tooltipRelationship="label"
            [nexaTooltip]="'Unblock ' + row.name"
            (click)="setStatus([row.id], 'active')"
          >
            <svg storyIcon="unlock"></svg>
          </button>
          <button
            nexaButton
            iconOnly
            size="sm"
            variant="ghost"
            color="danger"
            tooltipRelationship="label"
            [nexaTooltip]="'Delete ' + row.name"
            (click)="remove([row.id])"
          >
            <svg storyIcon="bin"></svg>
          </button>
        }
      </ng-template>

      <ng-template nexaTableBulkActions let-rows let-ids="ids">
        @let invited = idsOf(rows, "invited");
        @let active = idsOf(rows, "active");
        <button
          nexaButton
          size="sm"
          color="success"
          [disabled]="invited.length === 0"
          (click)="setStatus(invited, 'active')"
        >
          <svg storyIcon="check"></svg> Approve {{ invited.length }}
        </button>
        <button
          nexaButton
          size="sm"
          color="warning"
          [disabled]="active.length === 0"
          (click)="setStatus(active, 'blocked')"
        >
          <svg storyIcon="block"></svg> Block {{ active.length }}
        </button>
        <button nexaButton size="sm" color="danger" (click)="remove(ids)">
          <svg storyIcon="bin"></svg> Delete {{ ids.length }}
        </button>
      </ng-template>
    </nexa-data-table>
    <p role="status">Last action: {{ last() || "–" }}</p>
  `,
})
class PeopleWithIconActions extends People {}

/**
 * Icons and colours. An icon alone is short but not always clear, so each has a tooltip, which is also its name for
 * screen readers. In the bar for selected rows there is room for text as well. Never let only the colour tell what a
 * button does.
 */
export const IconActions: Story = {
  render: (look) => ({
    props: { columns: plainColumns, look },
    moduleMetadata: { imports: [PeopleWithIconActions] },
    template: `<story-people-with-icon-actions [look]="look" [columns]="columns" />`,
  }),
};

/** Scroll sideways: the name and the buttons stay. Select rows for what can be done with all of them. */
const wideColumns = plainColumns.map((column) => ({ ...column, minWidth: 180 }));
export const PinnedColumns: Story = {
  render: (look) => ({
    props: { columns: wideColumns, look },
    moduleMetadata: { imports: [PeopleWithActions] },
    template: `
      <div style="max-width: 44rem"><story-people-with-actions pinned [look]="look" [columns]="columns" /></div>`,
  }),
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
/** 10,000 rows, of which only the ones in view are drawn. So its rows always scroll, also with `scrollBody` off. */
export const TenThousandRows: Story = {
  args: { data: thousands, columns, virtual: true, pagination: false, scrollBody: true, showSearch: true },
};

export const CustomCells: Story = {
  args: {
    columns: [...plainColumns.slice(0, 4), { id: "actions", header: "Actions", actions: true }],
  },
  render: (args) =>
    table(
      args,
      `
      <ng-template nexaTableCell="name" let-row>
        <span style="display: flex; align-items: center; gap: 0.75rem">
          <nexa-avatar [name]="row.name" size="sm" />{{ row.name }}
        </span>
      </ng-template>
      <ng-template nexaTableCell="actions">
        <button nexaButton size="sm" variant="ghost">Edit</button>
      </ng-template>`,
    ),
};

export const Loading: Story = { args: { loading: true, data: [] } };
export const LoadingMore: Story = { args: { loading: true } };
export const Empty: Story = {
  args: { data: [] },
  render: (args) =>
    table(args, `<ng-template nexaTableEmpty>Nobody here yet. Invite your first colleague.</ng-template>`),
};
export const Failed: Story = { args: { data: [], error: "Could not load the people." } };

@Component({
  selector: "story-server-table",
  imports: [NEXA_DATA_TABLE],
  template: `
    <nexa-data-table
      ariaLabel="People"
      manual
      ${lookInputs}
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
  readonly look = input<DataTableOptions>({});
  readonly columns = plainColumns;
  readonly state = signal<Partial<DataTableState>>({ page: 1, pageSize: 25 });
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
  render: (look) => ({
    props: { look },
    moduleMetadata: { imports: [ServerTable] },
    template: `<story-server-table [look]="look" />`,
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
  render: (args) => table(args, "", bulkButton("Mail sturen")),
};
