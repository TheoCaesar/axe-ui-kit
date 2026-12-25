import {
  CASCADE_BACK_ICON_PATH,
  CASCADE_CLASS,
  CASCADE_DRILL_WIDTH,
  CASCADE_NEXT_ICON_PATH,
  CASCADING_SELECT_LABELS,
  LISTBOX_CHECK_ICON_PATH,
  LISTBOX_CHEVRON_ICON_PATH,
  LISTBOX_CLEAR_ICON_PATH,
  createTypeahead,
  cx,
  getCascadeChildren,
  getCascadeColumns,
  getCascadeKeyAction,
  getCascadeOptionAttributes,
  getCascadeOptionId,
  getCascadeOptions,
  getCascadeText,
  getCascadingSelectClassName,
  getInitialCascadePath,
  getSelectIds,
  getSelectTriggerAttributes,
  isBranch,
  isSelectLocked,
  isSamePath,
  openLayer,
  resolveOptions,
  scrollOptionIntoView,
  searchCascade,
  showsInputError,
  toCascadeKey,
  type CascadeLoaded,
  type CascadeOption,
  type CascadePath,
  type CascadingSelectLabels,
  type CascadingSelectOptions,
  type FloatingOptions,
} from "@nexa-ui/core";
import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { FieldShell, type FieldProps } from "../listbox/listbox";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";

const EMPTY: CascadePath = [];

export interface CascadingSelectProps
  extends
    CascadingSelectOptions,
    FieldProps,
    Pick<FloatingOptions, "placement" | "offset">,
    Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "prefix"> {
  options: readonly CascadeOption[];
  /** Controlled value: the values from the first step to the last. Null means nothing is chosen. */
  value?: readonly string[] | null;
  defaultValue?: readonly string[] | null;
  /** `options` are the chosen options themselves, in the same order. */
  onValueChange?: (value: readonly string[] | null, options: CascadeOption[]) => void;
  /** Gets the next step of an option with `hasChildren`. Asked once per option. */
  loadChildren?: (option: CascadeOption, path: readonly string[]) => Promise<readonly CascadeOption[]>;
  placeholder?: ReactNode;
  prefix?: ReactNode;
  /** A search field that looks through all steps at once. */
  searchable?: boolean;
  /** Shows only the last step in the field: "Utrecht". */
  lastOnly?: boolean;
  /** Between the steps. */
  separator?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<CascadingSelectLabels>;
  /** Where to render the panel. Default: document.body. */
  container?: HTMLElement | null;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Choose step by step: country, city, street.
 *
 *   <CascadingSelect label="Place" options={places} value={path} onValueChange={setPath} />
 */
export function CascadingSelect({
  variant,
  size,
  disabled,
  readOnly,
  required,
  invalid,
  loading,
  clearable,
  fullWidth,
  anyLevel,
  layout = "auto",
  expandOn = "click",
  options,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  loadChildren,
  placeholder = "Select…",
  prefix,
  searchable = false,
  lastOnly,
  separator,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label,
  helperText,
  errorText,
  name,
  labels,
  container,
  placement,
  offset,
  className,
  id,
  onKeyDown,
  onClick,
  onBlur,
  ref,
  ...rest
}: CascadingSelectProps) {
  const field: CascadingSelectOptions = {
    variant,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    loading,
    clearable,
    fullWidth,
    anyLevel,
    layout,
    expandOn,
  };
  const texts = resolveOptions(CASCADING_SELECT_LABELS, labels);
  const [loaded, setLoaded] = useState<CascadeLoaded>({});
  const [value, setValue] = useControllableState<readonly string[] | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => onValueChange?.(next, next ? getCascadeOptions(options, next, loaded) : []),
  });
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [active, setActive] = useState<CascadePath>(EMPTY);
  const [query, setQuery] = useState("");
  const [typeahead] = useState(() => createTypeahead());
  const triggerRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const mergedRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const baseId = useId();
  const ids = getSelectIds(baseId);
  if (id) ids.input = id;
  const locked = isSelectLocked(field);
  const parts = { label: label != null, helperText: helperText != null, errorText: errorText != null };

  const requested = useRef(new Set<string>());
  /** Asks for the next step when it isn't there. */
  const load = (path: CascadePath) => {
    const key = toCascadeKey(path);
    const option = getCascadeOptions(options, path, loaded)[path.length - 1];
    if (!loadChildren || !option?.hasChildren || option.children || option.disabled) return;
    if (requested.current.has(key)) return;
    requested.current.add(key);
    setLoaded((all) => ({ ...all, [key]: "loading" }));
    loadChildren(option, path).then(
      (children) => setLoaded((all) => ({ ...all, [key]: children })),
      () => {
        // Going there again tries again.
        requested.current.delete(key);
        setLoaded((all) => ({ ...all, [key]: "error" }));
      },
    );
  };
  const moveTo = (path: CascadePath) => {
    setActive(path);
    load(path);
  };
  const openPanel = () => {
    if (locked) return;
    setQuery("");
    moveTo(getInitialCascadePath(options, value, loaded));
    setOpenState(true);
  };
  const close = (focus = false) => {
    setOpenState(false);
    if (focus) triggerRef.current?.focus();
  };
  const choose = (path: CascadePath) => {
    const found = getCascadeOptions(options, path, loaded);
    const option = found[path.length - 1];
    if (!option || found.some((one) => one.disabled)) return;
    if (isBranch(option) && !anyLevel) {
      // Not a choice yet: go to the next step.
      const next = getCascadeChildren(options, path, loaded);
      const first = typeof next === "string" ? undefined : next.find((one) => !one.disabled);
      moveTo(first ? [...path, first.value] : path);
      return;
    }
    setActive(path);
    setValue(path);
    close(true);
  };

  const results = query.trim() ? searchCascade(options, query, { loaded, anyLevel, separator }) : null;
  const handlePanelKey = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    // With results on screen it is one list.
    const list: readonly CascadeOption[] = results
      ? results.map((one) => ({ value: toCascadeKey(one.path), label: one.label, disabled: one.disabled }))
      : options;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const searching = searchable && (query !== "" || event.key === " ");
    const action = getCascadeKeyAction(event.key, list, active, { loaded, rtl, searching });
    if (!action) {
      if (searchable || event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
      const parent = active.slice(0, -1);
      const siblings = getCascadeChildren(options, parent, loaded);
      if (typeof siblings === "string") return;
      const at = siblings.findIndex((one) => one.value === active[active.length - 1]);
      const found = typeahead.type(event.key, siblings, at);
      if (found !== -1) moveTo([...parent, siblings[found]!.value]);
      return;
    }
    if (action.type === "leave") {
      close();
      return;
    }
    event.preventDefault();
    if (action.type === "close") {
      event.stopPropagation();
      close(true);
    } else if (action.type === "move") {
      if (results) setActive(action.path);
      else moveTo(action.path);
    } else {
      const path = results?.find((one) => toCascadeKey(one.path) === active[0])?.path;
      if (path || !results) choose(path ?? active);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || locked) return;
    if (open) return handlePanelKey(event);
    if (!["Enter", " ", "ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    openPanel();
  };

  const text = getCascadeText(options, value, { loaded, separator, lastOnly });
  const activeId = active.length > 0 ? getCascadeOptionId(baseId, active) : undefined;
  return (
    <FieldShell
      className={cx(getCascadingSelectClassName(field), className)}
      ids={ids}
      label={label}
      onLabelClick={() => triggerRef.current?.focus()}
      helperText={helperText}
      errorText={errorText}
      showError={showsInputError(field, parts)}
      required={required}
      disabled={disabled}
      name={name}
      values={value ?? EMPTY}
    >
      <div className="nexa-input__control" ref={controlRef}>
        {prefix != null && <span className="nexa-input__prefix">{prefix}</span>}
        <div
          {...rest}
          {...getSelectTriggerAttributes(field, baseId, ids, { open, activeIndex: -1 }, parts)}
          aria-haspopup="tree"
          aria-controls={open ? `${baseId}-tree` : undefined}
          aria-activedescendant={open && !searchable ? activeId : undefined}
          ref={mergedRef}
          className="nexa-select__trigger"
          onKeyDown={handleKeyDown}
          onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented) return;
            if (open) close();
            else openPanel();
          }}
          onBlur={(event) => {
            onBlur?.(event);
            // Switching to another window also blurs, but the element stays active.
            if (!searchable && document.activeElement !== event.currentTarget) close();
          }}
        >
          {text ? (
            <span className="nexa-select__value">{text}</span>
          ) : (
            <span className="nexa-select__placeholder">{placeholder}</span>
          )}
        </div>
        {loading && <span className="nexa-input__spinner" aria-hidden="true" />}
        {clearable && !locked && !!value?.length && (
          <button
            type="button"
            className="nexa-select__clear"
            aria-label={texts.clear}
            onClick={() => {
              setValue(null);
              triggerRef.current?.focus();
            }}
          >
            <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
          </button>
        )}
        <span className="nexa-select__chevron" data-state={open ? "open" : "closed"} aria-hidden="true">
          <PathIcon d={LISTBOX_CHEVRON_ICON_PATH} />
        </span>
      </div>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <CascadePanel
            baseId={baseId}
            anchorRef={controlRef}
            placement={placement}
            offset={offset}
            field={field}
            texts={texts}
            options={options}
            loaded={loaded}
            active={active}
            value={value}
            query={query}
            results={results}
            searchable={searchable}
            labelledBy={label != null ? ids.label : rest["aria-labelledby"]}
            label={rest["aria-label"]}
            onQuery={(next) => {
              setQuery(next);
              const first = next.trim()
                ? searchCascade(options, next, { loaded, anyLevel, separator }).find((one) => !one.disabled)
                : null;
              setActive(first ? [toCascadeKey(first.path)] : getInitialCascadePath(options, value, loaded));
            }}
            onKeyDown={handlePanelKey}
            onMove={moveTo}
            onActive={setActive}
            onChoose={choose}
            onClose={() => close()}
          />,
          container ?? document.body,
        )}
    </FieldShell>
  );
}

interface CascadePanelProps extends Pick<FloatingOptions, "placement" | "offset"> {
  baseId: string;
  anchorRef: { readonly current: HTMLElement | null };
  field: CascadingSelectOptions;
  texts: CascadingSelectLabels;
  options: readonly CascadeOption[];
  loaded: CascadeLoaded;
  active: CascadePath;
  value: CascadePath | null;
  query: string;
  results: ReturnType<typeof searchCascade> | null;
  searchable: boolean;
  labelledBy?: string;
  label?: string;
  onQuery: (query: string) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  onMove: (path: CascadePath) => void;
  onActive: (path: CascadePath) => void;
  onChoose: (path: CascadePath) => void;
  onClose: () => void;
}

function CascadePanel({
  baseId,
  anchorRef,
  placement = "bottom-start",
  offset = 4,
  field,
  texts,
  options,
  loaded,
  active,
  value,
  query,
  results,
  searchable,
  labelledBy,
  label,
  onQuery,
  onKeyDown,
  onMove,
  onActive,
  onChoose,
  onClose,
}: CascadePanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const latest = useLatest(onClose);
  const drill =
    field.layout === "drill" || (field.layout !== "columns" && window.innerWidth < CASCADE_DRILL_WIDTH);
  const columns = getCascadeColumns(options, active, loaded);
  /** With one column at a time: the one you are in. */
  const shown = drill ? columns.slice(active.length - 1, active.length) : columns;
  const [first] = shown;
  const parents = drill && first ? getCascadeOptions(options, first.parent, loaded) : [];

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    searchRef.current?.focus({ preventScroll: true });
    return openLayer(document, {
      id: baseId,
      element: panel,
      getInsideElements: () => [anchorRef.current],
      onEscape: () => latest.current(),
      onOutsidePress: () => latest.current(),
    });
  }, [baseId, anchorRef, latest]);
  useFloating({
    getReference: useCallback(() => anchorRef.current, [anchorRef]),
    floatingRef: panelRef,
    revision: shown.length,
    placement,
    offset,
  });

  const byPointer = useRef(false);
  const activeId = active.length ? getCascadeOptionId(baseId, active) : undefined;
  useLayoutEffect(() => {
    const pointer = byPointer.current;
    byPointer.current = false;
    const option = activeId ? document.getElementById(activeId) : null;
    const column = option?.closest<HTMLElement>(".nexa-cascade__column");
    if (!option || !column || pointer) return;
    scrollOptionIntoView(column, option);
    // Many steps: the newest one comes into view.
    column.nextElementSibling?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [activeId, shown.length]);

  const hasStill = (event: { movementX: number; movementY: number }) =>
    event.movementX === 0 && event.movementY === 0;
  return (
    <div
      ref={panelRef}
      className={cx(
        CASCADE_CLASS,
        `${CASCADE_CLASS}--${field.size ?? "md"}`,
        drill && `${CASCADE_CLASS}--drill`,
      )}
      data-searching={results ? "" : undefined}
      // Focus stays in the field.
      onMouseDown={(event) => event.target !== searchRef.current && event.preventDefault()}
    >
      {searchable && (
        <input
          ref={searchRef}
          type="text"
          className="nexa-cascade__search"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={`${baseId}-tree`}
          aria-activedescendant={activeId}
          aria-label={texts.search}
          placeholder={texts.search}
          autoComplete="off"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => {
            onKeyDown(event);
            // The panel is at the end of the page: go on from the field.
            if (event.key === "Tab")
              anchorRef.current?.querySelector<HTMLElement>("[role=combobox]")?.focus();
          }}
        />
      )}
      {!results && parents.length > 0 && (
        <button
          type="button"
          className="nexa-cascade__back"
          tabIndex={-1}
          aria-label={`${texts.back}: ${parents[parents.length - 1]!.label}`}
          onClick={() => onMove(first!.parent)}
        >
          <PathIcon d={CASCADE_BACK_ICON_PATH} />
          {parents[parents.length - 1]!.label}
        </button>
      )}
      <div
        className="nexa-cascade__columns"
        id={`${baseId}-tree`}
        role="tree"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : label}
      >
        {results ? (
          <div className="nexa-cascade__column" role="group">
            {results.map((one) => {
              const path = [toCascadeKey(one.path)];
              return (
                <div
                  key={path[0]}
                  className="nexa-cascade__option"
                  {...getCascadeOptionAttributes(
                    baseId,
                    path,
                    { value: path[0]!, label: one.label, disabled: one.disabled },
                    { active, value: value && isSamePath(value, one.path) ? path : null, open: false },
                  )}
                  onPointerMove={(event) => {
                    if (hasStill(event) || one.disabled || isSamePath(active, path)) return;
                    byPointer.current = true;
                    onActive(path);
                  }}
                  onClick={() => onChoose(one.path)}
                >
                  <span className="nexa-cascade__text">{one.label}</span>
                </div>
              );
            })}
          </div>
        ) : (
          shown.map((column) => (
            <div key={toCascadeKey(column.parent)} className="nexa-cascade__column" role="group">
              {column.options.map((option) => {
                const path = [...column.parent, option.value];
                const branch = isBranch(option);
                const open = branch && isSamePath(active.slice(0, path.length), path);
                const attributes = getCascadeOptionAttributes(baseId, path, option, { active, value, open });
                return (
                  <div
                    key={option.value}
                    className="nexa-cascade__option"
                    {...attributes}
                    onPointerMove={(event) => {
                      if (field.expandOn !== "hover" || drill || hasStill(event) || option.disabled || open)
                        return;
                      if (isSamePath(active, path)) return;
                      byPointer.current = true;
                      onMove(path);
                    }}
                    onClick={() => {
                      if (option.disabled) return;
                      // With `anyLevel` the first press opens, the second one chooses.
                      if (branch && field.anyLevel && !isSamePath(active, path)) onMove(path);
                      else if (branch && !field.anyLevel && !drill) onMove(path);
                      else onChoose(path);
                    }}
                  >
                    <span className="nexa-cascade__text">
                      {option.label}
                      {option.description && (
                        <span className="nexa-cascade__description">{option.description}</span>
                      )}
                    </span>
                    {attributes["aria-selected"] === "true" && <PathIcon d={LISTBOX_CHECK_ICON_PATH} />}
                    {branch && (
                      <svg
                        className="nexa-cascade__next"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d={CASCADE_NEXT_ICON_PATH} />
                      </svg>
                    )}
                  </div>
                );
              })}
              {column.options.length === 0 && (
                <div className="nexa-cascade__status" role="status">
                  {column.status === "loading"
                    ? texts.loading
                    : column.status === "error"
                      ? texts.loadError
                      : texts.empty}
                </div>
              )}
            </div>
          ))
        )}
      </div>
      {results?.length === 0 && (
        <div className="nexa-cascade__status" role="status">
          {texts.noResults}
        </div>
      )}
    </div>
  );
}
