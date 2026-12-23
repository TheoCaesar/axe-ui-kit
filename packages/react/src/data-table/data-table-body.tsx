import {
  DATA_TABLE_ICON_PATHS,
  DATA_TABLE_INTERACTIVE,
  cx,
  getCellClassName,
  getColumnText,
  getColumnValue,
  getGroupCells,
  getGroupValueText,
  getRowWindow,
  getSelectableIds,
  getSelectionState,
  type CheckboxSize,
  type CheckedState,
  type DataTableColumnView,
  type DataTableEngineRow,
  type DataTableLabels,
  type DataTableState,
  type FloatingReference,
  type MenuInitialFocus,
} from "@nexa-ui/core";
import {
  Fragment,
  useEffect,
  useRef,
  type CSSProperties,
  type Dispatch,
  type MouseEvent,
  type ReactNode,
  type SetStateAction,
} from "react";
import { Checkbox } from "../checkbox/checkbox";
import { Skeleton } from "../skeleton/skeleton";
import { PathIcon } from "../utils/icon";
import type { DataTableColumnDef, DataTableProps } from "./data-table";
import { toCssStyle } from "./style";

/** A right-click menu, and the row it is for. */
export interface OpenRowMenu {
  id: string;
  count: number;
  focus: MenuInitialFocus;
  reference: FloatingReference;
}

export interface DataTableBodyProps<T>
  extends
    Pick<
      DataTableProps<T>,
      "columns" | "error" | "renderDetail" | "getRowLabel" | "onRowClick" | "getRowClassName"
    >,
    Required<Pick<DataTableProps<T>, "hasDetail" | "isRowSelectable" | "loading">> {
  rows: ReadonlyArray<DataTableEngineRow<T>>;
  views: ReadonlyArray<DataTableColumnView<T>>;
  state: DataTableState;
  selected: ReadonlySet<string>;
  labels: DataTableLabels;
  tree: boolean;
  single: boolean;
  checkboxSize: CheckboxSize;
  /** Place of the first row in the whole list, so stripes go on from page to page. */
  firstIndex: number;
  /** Only for a `virtual` table. */
  rowHeight: number | undefined;
  viewport: { scrollTop: number; height: number };
  /** What to say when there are no rows. */
  message: ReactNode;
  onRowMenu: ((row: DataTableEngineRow<T>, event: MouseEvent<HTMLTableRowElement>) => void) | undefined;
  /** The row whose right-click menu is open. */
  menuRowId: string | undefined;
  setRowMenu: Dispatch<SetStateAction<OpenRowMenu | null>>;
  select: (row: DataTableEngineRow<T>, checked: boolean, shift: boolean) => void;
  toggle: (id: string) => void;
}

/** React also sends what happens in a menu or popover of the row, though that is elsewhere in the page. */
export function isInRow(event: MouseEvent<HTMLTableRowElement>): boolean {
  return event.currentTarget.contains(event.target as Node);
}

export function DataTableBody<T>(props: DataTableBodyProps<T>) {
  const { rows, views, state, error, loading, message, rowHeight, viewport } = props;
  const range = rowHeight ? getRowWindow(viewport, rowHeight, rows.length) : { start: 0, end: rows.length };
  const { renderDetail, hasDetail } = props;
  const isOpen = (id: string) => state.expanded === "all" || state.expanded.includes(id);

  let content: ReactNode;
  if (error != null) content = <Message span={views.length} text={error} isError />;
  else if (rows.length > 0)
    content = (
      <>
        <Spacer span={views.length} height={range.start * (rowHeight ?? 0)} />
        {rows.slice(range.start, range.end).map((row, i) => {
          const index = range.start + i;
          if (row.group) return <GroupRow key={row.id} {...props} row={row} index={index} />;
          const detail = renderDetail !== undefined && hasDetail(row.original);
          const open = isOpen(row.id);
          return (
            <Fragment key={row.id}>
              <DataRow {...props} row={row} index={index} detail={detail} open={open} />
              {detail && open && (
                <tr className="nexa-data-table__detail">
                  <td className="nexa-data-table__cell" colSpan={views.length}>
                    <div className="nexa-data-table__detail-content">{renderDetail(row.original)}</div>
                  </td>
                </tr>
              )}
            </Fragment>
          );
        })}
        <Spacer span={views.length} height={(rows.length - range.end) * (rowHeight ?? 0)} />
      </>
    );
  else if (!loading) content = <Message span={views.length} text={message} />;
  else
    content = Array.from({ length: Math.min(state.pageSize, 10) }, (_, index) => (
      <tr key={index}>
        {views.map((view) => (
          <td key={view.id} className={getCellClassName(view)} style={toCssStyle(view.style)}>
            <Skeleton />
          </td>
        ))}
      </tr>
    ));
  return <tbody className="nexa-data-table__body">{content}</tbody>;
}

/** Takes the room of the rows that are not drawn, so the scrollbar is right. */
function Spacer({ span, height }: { span: number; height: number }) {
  if (height === 0) return null;
  return (
    <tr className="nexa-data-table__spacer-row" aria-hidden="true">
      <td colSpan={span} style={{ height }} />
    </tr>
  );
}

function Message({ span, text, isError = false }: { span: number; text: ReactNode; isError?: boolean }) {
  return (
    <tr>
      <td colSpan={span}>
        <div
          className={cx("nexa-data-table__message", isError && "nexa-data-table__message--error")}
          role={isError ? "alert" : undefined}
        >
          {text}
        </div>
      </td>
    </tr>
  );
}

interface RowProps<T> extends DataTableBodyProps<T> {
  row: DataTableEngineRow<T>;
  index: number;
}

function DataRow<T>({
  row,
  index,
  detail,
  open,
  views,
  selected,
  labels,
  tree,
  checkboxSize,
  firstIndex,
  rowHeight,
  select,
  toggle,
  isRowSelectable,
  getRowLabel,
  onRowClick,
  onRowMenu,
  menuRowId,
  setRowMenu,
  getRowClassName,
}: RowProps<T> & { detail: boolean; open: boolean }) {
  const { original, id } = row;
  const checked = selected.has(id);
  const firstData = views.find((view) => view.kind === "data")?.id;

  // Another page, another order or scrolling far away can take the row, and with it the menu, out of the page.
  const menuOpen = menuRowId === id;
  useEffect(() => {
    if (!menuOpen) return;
    return () => setRowMenu((old) => (old?.id === id ? null : old));
  }, [menuOpen, id, setRowMenu]);

  const renderCell = (column: DataTableColumnDef<T>) => {
    const content = column.cell
      ? column.cell(original, getColumnValue(column, original))
      : getColumnText(column, original);
    if (column.actions) return <div className="nexa-data-table__actions">{content}</div>;
    if (column.id !== firstData || (!tree && row.depth === 0)) return content;
    return (
      <Lead depth={row.depth}>
        {row.hasChildren ? (
          <Toggle open={row.expanded} labels={labels} onClick={() => toggle(id)} />
        ) : (
          tree && <span className="nexa-data-table__lead-space" />
        )}
        <span className="nexa-data-table__lead-text">{content}</span>
      </Lead>
    );
  };

  return (
    <tr
      className={cx("nexa-data-table__row", getRowClassName?.(original))}
      style={rowHeight ? { height: rowHeight } : undefined}
      // Only useful to a screen reader when some rows are not in the page.
      aria-rowindex={rowHeight ? index + 2 : undefined}
      data-odd={(firstIndex + index) % 2 === 1 ? "" : undefined}
      data-selected={checked ? "" : undefined}
      data-clickable={onRowClick ? "" : undefined}
      data-menu-open={menuOpen ? "" : undefined}
      onContextMenu={onRowMenu && ((event) => onRowMenu(row, event))}
      onClick={
        onRowClick &&
        ((event) => {
          if (isInRow(event) && !(event.target as Element).closest(DATA_TABLE_INTERACTIVE))
            onRowClick(original, event);
        })
      }
    >
      {views.map((view) => (
        <td key={view.id} className={getCellClassName(view)} style={toCssStyle(view.style)}>
          {view.kind === "select" && (
            <RowCheckbox
              size={checkboxSize}
              label={getRowLabel ? `${labels.selectRow}: ${getRowLabel(original)}` : labels.selectRow}
              checked={checked}
              disabled={!isRowSelectable(original)}
              onChange={(next, shift) => select(row, next, shift)}
            />
          )}
          {view.kind === "expand" && detail && (
            <Toggle open={open} labels={labels} onClick={() => toggle(id)} />
          )}
          {view.kind === "data" && renderCell(view.column as DataTableColumnDef<T>)}
        </td>
      ))}
    </tr>
  );
}

function GroupRow<T>({
  row,
  index,
  views,
  columns,
  selected,
  labels,
  single,
  checkboxSize,
  rowHeight,
  select,
  toggle,
  isRowSelectable,
}: RowProps<T>) {
  const { header, value } = getGroupValueText(columns, row);
  const ids = getSelectableIds(row, isRowSelectable);
  const text = labels.group(header, value || labels.emptyValue, row.group?.leaves.length ?? 0);
  return (
    <tr
      className="nexa-data-table__row nexa-data-table__row--group"
      style={rowHeight ? { height: rowHeight } : undefined}
      aria-rowindex={rowHeight ? index + 2 : undefined}
    >
      {getGroupCells(views, row).map((cell) => (
        <td
          key={cell.view.id}
          colSpan={cell.span}
          // The name of the group starts at the start, however its column is aligned.
          className={getCellClassName(cell.label ? { ...cell.view, column: undefined } : cell.view)}
          style={toCssStyle(cell.view.style)}
        >
          {cell.label ? (
            <Lead depth={row.depth}>
              <Toggle open={row.expanded} labels={labels} onClick={() => toggle(row.id)} />
              <span className="nexa-data-table__lead-text">{text}</span>
            </Lead>
          ) : cell.view.kind === "select" && !single ? (
            <RowCheckbox
              size={checkboxSize}
              label={`${labels.selectGroup}: ${text}`}
              checked={getSelectionState(ids, selected)}
              disabled={ids.length === 0}
              onChange={(next, shift) => select(row, next, shift)}
            />
          ) : (
            cell.text
          )}
        </td>
      ))}
    </tr>
  );
}

/** Indents the first cell of a row in a tree or a group. */
function Lead({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <span className="nexa-data-table__lead" style={{ "--_depth": depth } as CSSProperties}>
      {children}
    </span>
  );
}

function Toggle({ open, labels, onClick }: { open: boolean; labels: DataTableLabels; onClick: () => void }) {
  return (
    <button
      type="button"
      className="nexa-data-table__icon-button nexa-data-table__toggle"
      aria-expanded={open}
      aria-label={open ? labels.collapseRow : labels.expandRow}
      onClick={onClick}
    >
      <PathIcon d={DATA_TABLE_ICON_PATHS.chevron} />
    </button>
  );
}

/** A checkbox that also tells whether Shift was held. */
function RowCheckbox({
  size,
  label,
  checked,
  disabled,
  onChange,
}: {
  size: CheckboxSize;
  label: string;
  checked: CheckedState;
  disabled: boolean;
  onChange: (checked: boolean, shift: boolean) => void;
}) {
  const shiftRef = useRef(false);
  return (
    <span
      onClickCapture={(event) => {
        shiftRef.current = event.shiftKey;
      }}
    >
      <Checkbox
        size={size}
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onChange(next, shiftRef.current)}
      />
    </span>
  );
}
