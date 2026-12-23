import {
  PAGINATION_DEFAULT_PAGE_SIZE,
  PAGINATION_ICON_PATHS,
  PAGINATION_LABELS,
  clampPage,
  cx,
  getPageAfterResize,
  getPageCount,
  getPageRange,
  getPaginationClassName,
  getPaginationItemAttributes,
  getPaginationItemClassName,
  getPaginationItems,
  getPaginationTarget,
  isModifiedClick,
  parsePageInput,
  resolvePaginationOptions,
  type PaginationControl,
  type PaginationLabels,
  type PaginationOptions,
} from "@nexa-ui/core";
import { useState, type HTMLAttributes, type MouseEvent, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface PaginationProps extends PaginationOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Number of pages. Not needed when `total` is given. */
  count?: number;
  /** Number of rows in the whole list; the number of pages follows from it. */
  total?: number;
  /** Controlled current page, from 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Controlled rows per page (used with `total`). */
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  /** Shows a "Rows per page" choice with these sizes. */
  pageSizeOptions?: readonly number[];
  /**
   * Makes every page a real link, e.g. `(page) => "?page=" + page`, so it can
   * be opened in a new tab. A normal click only calls onPageChange, as a
   * client-side router needs; see `followLinks`.
   */
  getHref?: (page: number) => string;
  /** With `getHref`: let the browser follow the links instead of only calling onPageChange. */
  followLinks?: boolean;
  /** Texts, for translation. */
  labels?: Partial<PaginationLabels>;
  ref?: Ref<HTMLElement>;
}

/**
 * Page numbers for a long list.
 *
 *   <Pagination total={97} page={page} onPageChange={setPage} />
 *   <Pagination count={10} defaultPage={3} />
 */
export function Pagination({
  variant,
  size,
  shape,
  align,
  disabled,
  siblings,
  boundaries,
  showPrevNext,
  showFirstLast,
  compact,
  showRange,
  showJump,
  count: countProp,
  total,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  pageSize: pageSizeProp,
  defaultPageSize = PAGINATION_DEFAULT_PAGE_SIZE,
  onPageSizeChange,
  pageSizeOptions,
  getHref,
  followLinks = false,
  labels: labelsProp,
  className,
  ...rest
}: PaginationProps) {
  const options = resolvePaginationOptions({
    variant,
    size,
    shape,
    align,
    disabled,
    siblings,
    boundaries,
    showPrevNext,
    showFirstLast,
    compact,
    showRange,
    showJump,
  });
  const labels = { ...PAGINATION_LABELS, ...labelsProp };
  const [pageSize, setPageSize] = useControllableState({
    value: pageSizeProp,
    defaultValue: defaultPageSize,
    onChange: onPageSizeChange,
  });
  const [rawPage, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const [jump, setJump] = useState("");
  const count = countProp ?? getPageCount(total ?? 0, pageSize);
  const page = clampPage(rawPage, count);

  /** A page, or an arrow button. `target` null: it leads nowhere right now. */
  const renderItem = (target: number | null, label: string, content: ReactNode, control = false) => {
    const current = !control && target === page;
    const inert = options.disabled || target === null;
    const shared = {
      ...getPaginationItemAttributes({ label, current, disabled: inert }),
      className: getPaginationItemClassName(current, control),
    };
    const onClick = (event: MouseEvent) => {
      if (inert) {
        event.preventDefault();
        return;
      }
      if (getHref) {
        if (isModifiedClick(event)) return;
        if (!followLinks) event.preventDefault();
      }
      setPage(target);
    };
    return getHref && !inert ? (
      <a {...shared} href={getHref(target)} onClick={onClick}>
        {content}
      </a>
    ) : (
      <button {...shared} type="button" onClick={onClick}>
        {content}
      </button>
    );
  };
  const renderControl = (control: PaginationControl) => (
    <li>
      {renderItem(
        getPaginationTarget(control, page, count),
        labels[control],
        <PathIcon d={PAGINATION_ICON_PATHS[control]} />,
        true,
      )}
    </li>
  );

  const goToTyped = () => {
    const target = parsePageInput(jump, count);
    if (target !== null) setPage(target);
    setJump("");
  };
  const range = getPageRange(page, pageSize, total ?? 0);
  const sizeField = pageSizeOptions && (
    <label className="nexa-pagination__size">
      {labels.pageSize}
      <select
        className="nexa-pagination__select"
        value={pageSize}
        disabled={options.disabled}
        onChange={(event) => {
          const next = Number(event.target.value);
          setPageSize(next);
          setPage(getPageAfterResize(page, pageSize, next));
        }}
      >
        {pageSizeOptions.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );

  return (
    <nav aria-label={labels.nav} {...rest} className={cx(getPaginationClassName(options), className)}>
      {options.showRange && total !== undefined && (
        <span className="nexa-pagination__range">{labels.range(range.from, range.to, total)}</span>
      )}
      {options.align === "split" && sizeField}
      <ul className="nexa-pagination__list">
        {options.showFirstLast && renderControl("first")}
        {options.showPrevNext && renderControl("previous")}
        {options.compact ? (
          <li className="nexa-pagination__status" aria-live="polite">
            {labels.pageOf(page, count)}
          </li>
        ) : (
          getPaginationItems(page, count, options).map((item) => (
            <li key={item}>
              {typeof item === "number" ? (
                renderItem(item, labels.page(item), item)
              ) : (
                <span className="nexa-pagination__ellipsis" aria-hidden="true">
                  …
                </span>
              )}
            </li>
          ))
        )}
        {options.showPrevNext && renderControl("next")}
        {options.showFirstLast && renderControl("last")}
      </ul>
      {options.align !== "split" && sizeField}
      {options.showJump && (
        <label className="nexa-pagination__jump">
          {labels.jump}
          <input
            className="nexa-pagination__input"
            inputMode="numeric"
            value={jump}
            disabled={options.disabled}
            onChange={(event) => setJump(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault(); // don't submit a surrounding form
              goToTyped();
            }}
            onBlur={goToTyped}
          />
        </label>
      )}
    </nav>
  );
}
