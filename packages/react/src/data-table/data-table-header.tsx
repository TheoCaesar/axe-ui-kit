import {
  DATA_TABLE_ICON_PATHS,
  getAriaSort,
  getCellClassName,
  getColumnAbilities,
  getHeaderGroups,
  getMoveTarget,
  getSort,
  moveColumn,
  setFilter,
  setHidden,
  setPin,
  setSort,
  toggleGroupBy,
  toggleSort,
  type DataTableColumnView,
  type DataTableLabels,
  type DataTableState,
  type ResolvedDataTableOptions,
} from "@nexa-ui/core";
import type { ReactNode } from "react";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../menu/menu";
import { PathIcon } from "../utils/icon";
import type { DataTableColumnDef } from "./data-table";
import { DataTableFilterButton, DataTableFilterField } from "./data-table-filter";
import { toCssStyle } from "./style";

export type DataTableChange = (change: (state: DataTableState) => DataTableState) => void;

export interface DataTableHeaderProps<T> {
  views: ReadonlyArray<DataTableColumnView<T>>;
  columns: ReadonlyArray<DataTableColumnDef<T>>;
  data: readonly T[];
  state: DataTableState;
  options: ResolvedDataTableOptions;
  labels: DataTableLabels;
  locale?: string;
  tree: boolean;
  change: DataTableChange;
  selectAll: ReactNode;
}

export function DataTableHeader<T>(props: DataTableHeaderProps<T>) {
  const { views, data, state, options, labels, locale, change, selectAll } = props;
  const groups = getHeaderGroups(views);
  const filterRow = options.filterDisplay === "row" && views.some((view) => view.column?.filter);
  return (
    <thead className="nexa-data-table__header">
      {groups.length > 0 && (
        <tr>
          {groups.map((group) =>
            group.label === undefined ? (
              <td key={group.key} className="nexa-data-table__head" colSpan={group.span} />
            ) : (
              <th
                key={group.key}
                scope="colgroup"
                className="nexa-data-table__head nexa-data-table__head-group"
                colSpan={group.span}
              >
                {group.label}
              </th>
            ),
          )}
        </tr>
      )}
      <tr>
        {views.map((view) =>
          view.kind === "data" ? (
            <HeaderCell key={view.id} {...props} view={view} />
          ) : (
            <th
              key={view.id}
              scope="col"
              className={getCellClassName(view, "head")}
              style={toCssStyle(view.style)}
              data-column={view.id}
              data-control=""
              data-pin={view.pin ?? undefined}
            >
              {view.kind === "select" ? (
                selectAll
              ) : (
                <span className="nexa-data-table__sr-only">{labels.details}</span>
              )}
            </th>
          ),
        )}
      </tr>
      {filterRow && (
        <tr className="nexa-data-table__filter-row">
          {views.map((view) => (
            <td key={view.id} className={getCellClassName(view, "head")} style={toCssStyle(view.style)}>
              {view.column?.filter && (
                <DataTableFilterField
                  compact
                  column={view.column}
                  data={data}
                  labels={labels}
                  locale={locale}
                  value={state.filters[view.id]}
                  onChange={(value) => change((old) => setFilter(old, view.id, value))}
                />
              )}
            </td>
          ))}
        </tr>
      )}
    </thead>
  );
}

function HeaderCell<T>({
  view,
  views,
  columns,
  data,
  state,
  options,
  labels,
  locale,
  tree,
  change,
}: DataTableHeaderProps<T> & { view: DataTableColumnView<T> }) {
  const column = view.column as DataTableColumnDef<T>;
  const can = getColumnAbilities(column, options, tree);
  const sort = getSort(state, column.id);
  const title = <span className="nexa-data-table__title">{column.renderHeader?.() ?? column.header}</span>;

  const before = getMoveTarget(views, column.id, -1);
  const after = getMoveTarget(views, column.id, 1);
  const lastOne = views.filter((one) => one.kind === "data").length === 1;
  const sortTo = (direction: "asc" | "desc" | null) => change((old) => setSort(old, column.id, direction));
  const moveTo = (target: string | null, place: "before" | "after") => () => {
    if (target) change((old) => moveColumn(old, columns, column.id, target, place));
  };
  const sections = [
    can.sort && (
      <>
        <MenuItem disabled={sort === "asc"} onClick={() => sortTo("asc")}>
          {labels.sortAsc}
        </MenuItem>
        <MenuItem disabled={sort === "desc"} onClick={() => sortTo("desc")}>
          {labels.sortDesc}
        </MenuItem>
        {sort && <MenuItem onClick={() => sortTo(null)}>{labels.clearSort}</MenuItem>}
      </>
    ),
    can.group && (
      <MenuItem disabled={lastOne} onClick={() => change((old) => toggleGroupBy(old, column.id))}>
        {labels.groupBy}
      </MenuItem>
    ),
    can.pin && (
      <>
        {(["start", "end"] as const).map((pin) =>
          view.pin === pin ? null : (
            <MenuItem key={pin} onClick={() => change((old) => setPin(old, column.id, pin))}>
              {pin === "start" ? labels.pinStart : labels.pinEnd}
            </MenuItem>
          ),
        )}
        {view.pin && (
          <MenuItem onClick={() => change((old) => setPin(old, column.id, null))}>{labels.unpin}</MenuItem>
        )}
      </>
    ),
    can.reorder && (
      <>
        <MenuItem disabled={!before} onClick={moveTo(before, "before")}>
          {labels.moveStart}
        </MenuItem>
        <MenuItem disabled={!after} onClick={moveTo(after, "after")}>
          {labels.moveEnd}
        </MenuItem>
      </>
    ),
    can.hide && (
      <MenuItem disabled={lastOne} onClick={() => change((old) => setHidden(old, column.id, true))}>
        {labels.hide}
      </MenuItem>
    ),
  ].filter(Boolean);

  return (
    <th
      scope="col"
      className={getCellClassName(view, "head")}
      style={toCssStyle(view.style)}
      aria-sort={getAriaSort(state, column.id)}
      data-column={column.id}
      data-pin={view.pin ?? undefined}
      data-reorder={can.reorder ? "" : undefined}
    >
      <div className="nexa-data-table__head-content">
        {can.sort ? (
          <button
            type="button"
            className="nexa-data-table__sort"
            data-sorted={sort ? "" : undefined}
            onClick={(event) => change((old) => toggleSort(old, column, event.shiftKey && options.multiSort))}
          >
            {title}
            <PathIcon d={DATA_TABLE_ICON_PATHS[sort ?? "unsorted"]} />
            {sort && state.sort.length > 1 && (
              <span className="nexa-data-table__sort-order">
                {" "}
                {state.sort.findIndex((one) => one.id === column.id) + 1}
              </span>
            )}
          </button>
        ) : (
          title
        )}
        {can.filter && options.filterDisplay === "popover" && (
          <DataTableFilterButton
            column={column}
            data={data}
            labels={labels}
            locale={locale}
            value={state.filters[column.id]}
            onChange={(value) => change((old) => setFilter(old, column.id, value))}
          />
        )}
        {options.columnMenu && sections.length > 0 && (
          <Menu>
            <MenuTrigger asChild>
              <button
                type="button"
                className="nexa-data-table__icon-button"
                aria-label={labels.columnMenu(column.header)}
                data-no-drag=""
              >
                <PathIcon d={DATA_TABLE_ICON_PATHS.menu} />
              </button>
            </MenuTrigger>
            <MenuContent size="sm">
              {sections.map((section, index) => (
                <div key={index} role="none">
                  {index > 0 && <MenuSeparator />}
                  {section}
                </div>
              ))}
            </MenuContent>
          </Menu>
        )}
      </div>
      {can.resize && (
        <span
          className="nexa-data-table__resize"
          role="separator"
          aria-orientation="vertical"
          aria-label={labels.resize(column.header)}
          tabIndex={0}
          data-resize={column.id}
        />
      )}
    </th>
  );
}
