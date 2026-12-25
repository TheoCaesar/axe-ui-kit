import {
  DATA_TABLE_ICON_PATHS,
  DATA_TABLE_SIZES,
  LISTBOX_CLEAR_ICON_PATH,
  clearFilters,
  getActiveFilters,
  getColumnAbilities,
  setHidden,
  setSearch,
  toggleGroupBy,
  type DataTableLabels,
  type DataTableSize,
  type DataTableState,
  type ResolvedDataTableOptions,
} from "@nexa-ui/core";
import type { ReactNode } from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "../menu/menu";
import { PathIcon } from "../utils/icon";
import type { DataTableColumnDef } from "./data-table";
import type { DataTableChange } from "./data-table-header";

export interface DataTableToolbarProps<T> {
  columns: ReadonlyArray<DataTableColumnDef<T>>;
  state: DataTableState;
  options: ResolvedDataTableOptions;
  labels: DataTableLabels;
  change: DataTableChange;
  onExport: () => void;
  children?: ReactNode;
}

/** Search, the app's own buttons, and the menus for how the table looks. */
export function DataTableToolbar<T>({
  columns,
  state,
  options,
  labels,
  change,
  onExport,
  children,
}: DataTableToolbarProps<T>) {
  const filtered = options.filterDisplay !== "none" && getActiveFilters(state).length > 0;
  const { showSearch, showColumns, showDensity, showExport } = options;
  const visible = columns.filter(({ id }) => !state.hidden.includes(id) && !state.groupBy.includes(id));
  const hideable = columns.filter((column) => getColumnAbilities(column, options).hide);
  const grouped = state.groupBy.flatMap((id) => columns.find((column) => column.id === id) ?? []);
  const show = showSearch || showColumns || showDensity || showExport || filtered || children != null;
  return (
    <>
      {show && (
        <div className="nexa-data-table__toolbar">
          {showSearch && (
            <div className="nexa-data-table__search">
              <Input
                type="search"
                size="sm"
                fullWidth
                clearable
                aria-label={labels.search}
                placeholder={labels.search}
                clearLabel={labels.clearSearch}
                value={state.search}
                onValueChange={(search) => change((old) => setSearch(old, search))}
              />
            </div>
          )}
          {filtered && (
            <Button size="sm" variant="ghost" onClick={() => change(clearFilters)}>
              {labels.clearFilters}
            </Button>
          )}
          <span className="nexa-data-table__spacer" />
          {children}
          {showColumns && (
            <Menu>
              <MenuTrigger size="sm" variant="ghost">
                <PathIcon d={DATA_TABLE_ICON_PATHS.columns} />
                {labels.columns}
              </MenuTrigger>
              <MenuContent size="sm" placement="bottom-end">
                {hideable.map(({ id, header }) => {
                  const shown = !state.hidden.includes(id);
                  return (
                    <MenuCheckboxItem
                      key={id}
                      checked={shown}
                      disabled={shown && visible.length === 1}
                      onCheckedChange={(checked) => change((old) => setHidden(old, id, !checked))}
                    >
                      {header}
                    </MenuCheckboxItem>
                  );
                })}
              </MenuContent>
            </Menu>
          )}
          {showDensity && (
            <Menu>
              <MenuTrigger size="sm" variant="ghost">
                <PathIcon d={DATA_TABLE_ICON_PATHS.density} />
                {labels.density}
              </MenuTrigger>
              <MenuContent size="sm" placement="bottom-end">
                <MenuRadioGroup
                  aria-label={labels.density}
                  value={state.density ?? options.size}
                  onValueChange={(density) =>
                    change((old) => ({ ...old, density: density as DataTableSize }))
                  }
                >
                  {DATA_TABLE_SIZES.map((size) => (
                    <MenuRadioItem key={size} value={size}>
                      {labels.densities[size]}
                    </MenuRadioItem>
                  ))}
                </MenuRadioGroup>
              </MenuContent>
            </Menu>
          )}
          {showExport && (
            <Button size="sm" variant="ghost" onClick={onExport}>
              <PathIcon d={DATA_TABLE_ICON_PATHS.export} />
              {labels.export}
            </Button>
          )}
        </div>
      )}
      {grouped.length > 0 && (
        <div className="nexa-data-table__groups">
          {grouped.map(({ id, header }) => (
            <button
              key={id}
              type="button"
              className="nexa-data-table__chip"
              aria-label={labels.ungroup(header)}
              onClick={() => change((old) => toggleGroupBy(old, id))}
            >
              {header}
              <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
