import {
  COMMAND_SEARCH_ICON_PATH,
  FILTER_BAR_ADD_ICON_PATH,
  FILTER_BAR_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  applyFilterView,
  clearFilters,
  cx,
  getActiveFilterView,
  getFilterBarClassName,
  getFilterBarItems,
  getFilterColumns,
  getFilterText,
  isFilterEmpty,
  resolveDataTableState,
  setFilter,
  setSearch,
  type DataTableColumn,
  type DataTableFilterValue,
  type DataTableState,
  type FilterBarLabels,
  type FilterBarOptions,
  type FilterBarView,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Button } from "../button/button";
import { DataTableFilterField } from "../data-table/data-table-filter";
import { Input } from "../input/input";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../menu/menu";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

const NO_STATE: Partial<DataTableState> = {};
const NONE: readonly never[] = [];

export interface FilterBarProps<T>
  extends FilterBarOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The columns of your DataTable, or a list like it. Those with a `filter` are in the bar. */
  columns: ReadonlyArray<DataTableColumn<T>>;
  /** All rows: a "select" filter without options of its own takes them from here. */
  data?: readonly T[];
  /** Controlled state: the same as that of the DataTable. */
  state?: Partial<DataTableState>;
  defaultState?: Partial<DataTableState>;
  onStateChange?: (state: DataTableState) => void;
  /** The search field. Default: true. */
  search?: boolean;
  /** Ids of filters that are always on screen. The others come from the "Filter" button. */
  pinned?: readonly string[];
  /** Saved filters, as buttons above the bar. */
  views?: readonly FilterBarView[];
  /** How many rows are left. */
  count?: number;
  /** For dates and numbers, e.g. "nl-NL". */
  locale?: string;
  labels?: Partial<FilterBarLabels>;
  /** Your own buttons, at the end. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Search and filters above a list. It has the same columns and state as a DataTable.
 *
 *   const [state, setState] = useState<Partial<DataTableState>>({});
 *   <FilterBar columns={columns} data={rows} state={state} onStateChange={setState} />
 *   <DataTable columns={columns} data={rows} state={state} onStateChange={setState} filterDisplay="none" />
 *
 * For another kind of list, `filterRows(rows, columns, state)` gives what is left.
 */
export function FilterBar<T>({
  columns,
  data = NONE,
  state: stateProp,
  defaultState = NO_STATE,
  onStateChange,
  search = true,
  pinned = NONE,
  views = NONE,
  count,
  locale,
  labels,
  size = "md",
  variant,
  bordered,
  className,
  children,
  ...rest
}: FilterBarProps<T>) {
  const texts = { ...FILTER_BAR_LABELS, ...labels };
  const [partial, setPartial] = useControllableState<Partial<DataTableState>>({
    value: stateProp,
    defaultValue: defaultState,
    onChange: onStateChange as ((state: Partial<DataTableState>) => void) | undefined,
  });
  const state = resolveDataTableState(partial);
  /** Added, but without a value so far. */
  const [added, setAdded] = useState<string | null>(null);
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const { shown, others } = getFilterBarItems(columns, state, { pinned, added });
  const canAdd = getFilterColumns(columns).some((column) => !pinned.includes(column.id));
  const active = shown.filter((column) => !isFilterEmpty(state.filters[column.id])).length;
  const activeView = getActiveFilterView(views, state);

  // A filter that goes away takes the focus with it. Then the row gets it back.
  const lostFocus = useRef(false);
  useLayoutEffect(() => {
    if (!lostFocus.current) return;
    lostFocus.current = false;
    if (document.activeElement && document.activeElement !== document.body) return;
    const target = addRef.current ?? searchRef.current ?? rowRef.current?.querySelector("button");
    target?.focus();
  });

  const change = (column: string, value: DataTableFilterValue | undefined) =>
    setPartial(setFilter(state, column, value));
  const close = (column: string) => {
    setOpenFilter((open) => (open === column ? null : open));
    if (!isFilterEmpty(state.filters[column]) || pinned.includes(column)) return;
    lostFocus.current = true;
    setAdded(null);
  };

  return (
    <div
      role="search"
      aria-label={texts.bar}
      {...rest}
      className={cx(getFilterBarClassName({ size, variant, bordered }), className)}
    >
      {views.length > 0 && (
        <div className="nexa-filter-bar__views" role="group" aria-label={texts.views}>
          {views.map((view) => (
            <button
              key={view.value}
              type="button"
              className="nexa-filter-bar__view"
              aria-pressed={view.value === activeView}
              onClick={() => {
                setAdded(null);
                setPartial(applyFilterView(state, view));
              }}
            >
              {view.label}
            </button>
          ))}
        </div>
      )}
      <div className="nexa-filter-bar__row" ref={rowRef}>
        {search && (
          <Input
            ref={searchRef}
            className="nexa-filter-bar__search"
            size={size}
            type="search"
            clearable
            aria-label={texts.search}
            placeholder={texts.search}
            clearLabel={texts.clearSearch}
            prefix={<SearchIcon />}
            value={state.search}
            onValueChange={(text) => setPartial(setSearch(state, text))}
          />
        )}
        {shown.map((column) => {
          const value = state.filters[column.id];
          const text = getFilterText(column, value, { data, locale, labels: texts });
          return (
            <span className="nexa-filter-bar__filter" key={column.id} data-active={text ? "" : undefined}>
              <Popover
                open={openFilter === column.id}
                onOpenChange={(open) => (open ? setOpenFilter(column.id) : close(column.id))}
              >
                <PopoverTrigger asChild>
                  <button type="button" className="nexa-filter-bar__edit" id={`${id}-${column.id}`}>
                    <span>{text ? texts.active(column.header, text) : column.header}</span>
                    <PathIcon d="m6 9 6 6 6-6" />
                  </button>
                </PopoverTrigger>
                <PopoverContent size="sm" placement="bottom-start" aria-label={texts.filter(column.header)}>
                  <div className="nexa-filter-bar__panel nexa-data-table__filter">
                    <DataTableFilterField
                      column={column}
                      value={value}
                      onChange={(next) => {
                        // Stays while its panel is open, also when it is made empty.
                        setAdded(column.id);
                        change(column.id, next);
                      }}
                      data={data}
                      labels={texts}
                      locale={locale}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={!text}
                      onClick={() => change(column.id, undefined)}
                    >
                      {texts.clearFilter}
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              {(text || !pinned.includes(column.id)) && (
                <button
                  type="button"
                  className="nexa-filter-bar__remove"
                  aria-label={texts.removeFilter(column.header)}
                  onClick={() => {
                    setAdded(null);
                    setOpenFilter(null);
                    lostFocus.current = true;
                    change(column.id, undefined);
                  }}
                >
                  <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
                </button>
              )}
            </span>
          );
        })}
        {canAdd && others.length > 0 && (
          <Menu>
            <MenuTrigger asChild>
              <button type="button" className="nexa-filter-bar__add" ref={addRef}>
                <PathIcon d={FILTER_BAR_ADD_ICON_PATH} />
                {texts.addFilter}
              </button>
            </MenuTrigger>
            <MenuContent aria-label={texts.addFilter}>
              {others.map((column) => (
                <MenuItem
                  key={column.id}
                  onClick={() => {
                    setAdded(column.id);
                    setOpenFilter(column.id);
                  }}
                >
                  {column.header}
                </MenuItem>
              ))}
            </MenuContent>
          </Menu>
        )}
        {(active > 0 || (search && state.search.trim() !== "")) && (
          <button
            type="button"
            className="nexa-filter-bar__clear"
            onClick={() => {
              setAdded(null);
              lostFocus.current = true;
              setPartial(clearFilters(state));
            }}
          >
            {texts.clearFilters}
          </button>
        )}
        {count !== undefined && (
          <span className="nexa-filter-bar__count" role="status">
            {texts.results(count)}
          </span>
        )}
        {children != null && <div className="nexa-filter-bar__end">{children}</div>}
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <span style={{ display: "inline-flex", width: "1em", height: "1em" }}>
      <PathIcon d={COMMAND_SEARCH_ICON_PATH} />
    </span>
  );
}
