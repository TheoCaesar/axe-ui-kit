import {
  COMMAND_BACK_ICON_PATH,
  COMMAND_CLASS,
  COMMAND_DIALOG_CLASS,
  COMMAND_HOTKEY,
  COMMAND_LABELS,
  COMMAND_MORE_ICON_PATH,
  COMMAND_SEARCH_ICON_PATH,
  cx,
  formatShortcut,
  getCommandClassName,
  getCommandItems,
  getCommandKeyAction,
  getCommandPage,
  getListboxAttributes,
  getListboxId,
  getNextOptionIndex,
  getOptionAttributes,
  getOptionId,
  groupOptions,
  isApplePlatform,
  isModifiedClick,
  matchesShortcut,
  scrollOptionIntoView,
  splitMatch,
  type CommandFilter,
  type CommandItemInput,
  type CommandLabels,
  type CommandOptions,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Dialog, DialogContent } from "../dialog/dialog";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface ShortcutKeysProps extends HTMLAttributes<HTMLSpanElement> {
  /** Such as "mod+k". "mod" is ⌘ on a Mac and Ctrl elsewhere. */
  keys: string;
}

const noSubscription = () => () => {};

/** Shows a keyboard shortcut the way the user's computer writes it. */
export function ShortcutKeys({ keys, className, ...rest }: ShortcutKeysProps) {
  // The server doesn't know the computer yet.
  const apple = useSyncExternalStore(noSubscription, isApplePlatform, () => false);
  return (
    <span {...rest} className={cx(`${COMMAND_CLASS}__keys`, className)}>
      {formatShortcut(keys, apple).map((key, i) => (
        <kbd key={i} className={`${COMMAND_CLASS}__key`}>
          {key}
        </kbd>
      ))}
    </span>
  );
}

export interface CommandMenuProps
  extends CommandOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "children"> {
  items: readonly CommandItemInput[];
  /** An item was chosen, with the mouse or with Enter. */
  onSelect?: (item: CommandItemInput, event: MouseEvent<HTMLElement>) => void;
  /** Controlled text of the search field. */
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** Your own score per item, or `false` when the items are filtered already. */
  filter?: CommandFilter;
  /** Show at most this many. */
  limit?: number;
  loading?: boolean;
  /** Below the list. Default: hints about the keys. `null` for nothing. */
  footer?: ReactNode;
  /** Draws the text of an item. */
  renderItem?: (item: CommandItemInput, query: string) => ReactNode;
  /** Texts, for translation. */
  labels?: Partial<CommandLabels>;
  ref?: Ref<HTMLDivElement>;
}

/** The search field and its list, to put in the page. CommandPalette shows it in a dialog. */
export function CommandMenu({
  items,
  onSelect,
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  filter,
  limit,
  loading = false,
  footer,
  renderItem,
  labels,
  size,
  loop = true,
  className,
  ...rest
}: CommandMenuProps) {
  const [query, setQuery] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: onQueryChange,
  });
  const [path, setPath] = useState<readonly string[]>([]);
  const page = useMemo(() => getCommandPage(items, path), [items, path]);
  const shown = useMemo(
    () => getCommandItems(page.items, query, filter, limit),
    [page.items, query, filter, limit],
  );
  // The highlighted item, by value: it stays the same one when the list changes under it.
  const [active, setActive] = useState<string | null>(null);
  const found = shown.findIndex((item) => item.value === active && !item.disabled);
  const activeIndex = found === -1 ? getNextOptionIndex(shown, -1, "first") : found;

  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const texts = { ...COMMAND_LABELS, ...labels };

  const byPointer = useRef(false);
  useLayoutEffect(() => {
    const list = listRef.current;
    const option = document.getElementById(getOptionId(baseId, activeIndex));
    if (byPointer.current) byPointer.current = false;
    else if (list && activeIndex <= 0) list.scrollTop = 0;
    else if (list && option) scrollOptionIntoView(list, option);
  }, [baseId, activeIndex, shown]);

  const search = (text: string) => {
    setQuery(text);
    setActive(null);
  };
  const goTo = (next: readonly string[]) => {
    setPath(next);
    search("");
    inputRef.current?.focus();
  };
  const goBack = () => {
    const from = path[path.length - 1];
    goTo(path.slice(0, -1));
    setActive(from ?? null);
  };

  const choose = (item: CommandItemInput, event: MouseEvent<HTMLElement>) => {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    if (item.items) {
      event.preventDefault();
      goTo([...path, item.value]);
      return;
    }
    // Ctrl+click opens a link in a new tab; that is the browser's work.
    if (item.href !== undefined && isModifiedClick(event)) return;
    item.onSelect?.();
    onSelect?.(item, event);
  };

  const renderRow = (item: CommandItemInput, index: number) => {
    const isActive = index === activeIndex;
    const props = {
      ...getOptionAttributes(baseId, index, {
        selected: isActive,
        active: isActive,
        disabled: item.disabled,
      }),
      className: `${COMMAND_CLASS}__item`,
      onPointerMove: (event: PointerEvent) => {
        // Scrolling with the keyboard moves rows under a mouse that stands still.
        const still = event.movementX === 0 && event.movementY === 0;
        if (still || item.disabled || isActive) return;
        byPointer.current = true;
        setActive(item.value);
      },
      onClick: (event: MouseEvent<HTMLElement>) => choose(item, event),
      children: (
        <>
          {item.icon && <PathIcon d={item.icon} />}
          <span className={`${COMMAND_CLASS}__text`}>
            {renderItem ? renderItem(item, query) : <ItemText item={item} query={query} />}
          </span>
          {item.shortcut && <ShortcutKeys keys={item.shortcut} />}
          {item.items && (
            <svg
              className={`${COMMAND_CLASS}__more`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={COMMAND_MORE_ICON_PATH} />
            </svg>
          )}
        </>
      ),
    };
    return item.href !== undefined && !item.disabled ? (
      <a key={item.value} {...props} href={item.href} tabIndex={-1} />
    ) : (
      <div key={item.value} {...props} />
    );
  };

  return (
    <div {...rest} className={cx(getCommandClassName({ size }), className)}>
      <div className={`${COMMAND_CLASS}__search`}>
        {page.parent ? (
          <button
            type="button"
            className={`${COMMAND_CLASS}__back`}
            aria-label={`${texts.back}: ${page.parent.label}`}
            onClick={goBack}
          >
            <PathIcon d={COMMAND_BACK_ICON_PATH} />
            <span>{page.parent.label}</span>
          </button>
        ) : (
          <PathIcon d={COMMAND_SEARCH_ICON_PATH} />
        )}
        <input
          ref={inputRef}
          className={`${COMMAND_CLASS}__input`}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={getListboxId(baseId)}
          aria-activedescendant={activeIndex === -1 ? undefined : getOptionId(baseId, activeIndex)}
          aria-label={page.parent?.label ?? texts.title}
          placeholder={page.parent ? page.parent.placeholder : texts.placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          data-autofocus=""
          value={query}
          onChange={(event) => search(event.target.value)}
          onKeyDown={(event) => {
            const action = getCommandKeyAction(event.nativeEvent, { query, nested: path.length > 0 });
            if (!action) return;
            event.preventDefault();
            if (action.type === "back") goBack();
            else if (action.type === "move") {
              const next = getNextOptionIndex(shown, activeIndex, action.move, loop);
              setActive(shown[next]?.value ?? null);
            } else document.getElementById(getOptionId(baseId, activeIndex))?.click();
          }}
        />
      </div>
      <div
        {...getListboxAttributes(baseId, {})}
        ref={listRef}
        className={`${COMMAND_CLASS}__list`}
        aria-label={page.parent?.label ?? texts.title}
        aria-busy={loading || undefined}
        // Focus stays in the field.
        onMouseDown={(event) => event.preventDefault()}
      >
        {groupOptions(shown).map((group, i) => {
          const headingId = `${baseId}-heading-${i}`;
          return (
            <div
              key={group.label ?? ""}
              className={`${COMMAND_CLASS}__group`}
              role={group.label === undefined ? "presentation" : "group"}
              aria-labelledby={group.label === undefined ? undefined : headingId}
            >
              {group.label !== undefined && (
                <div className={`${COMMAND_CLASS}__heading`} id={headingId} role="presentation">
                  {group.label}
                </div>
              )}
              {group.items.map(({ option, index }) => renderRow(option, index))}
            </div>
          );
        })}
      </div>
      <div className={`${COMMAND_CLASS}__status`} role="status">
        {loading ? texts.loading : shown.length === 0 ? texts.empty : null}
      </div>
      {footer !== null && (
        <div className={`${COMMAND_CLASS}__footer`}>
          {footer ?? (
            <>
              <span className={`${COMMAND_CLASS}__hint`}>
                <ShortcutKeys keys="arrowup+arrowdown" /> {texts.navigate}
              </span>
              <span className={`${COMMAND_CLASS}__hint`}>
                <ShortcutKeys keys="enter" /> {texts.select}
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function ItemText({ item, query }: { item: CommandItemInput; query: string }) {
  return (
    <>
      {splitMatch(item.label, query).map((part, i) =>
        part.match ? (
          <mark key={i} className={`${COMMAND_CLASS}__match`}>
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
      {item.description && <span className={`${COMMAND_CLASS}__description`}>{item.description}</span>}
    </>
  );
}

export interface CommandPaletteProps extends CommandMenuProps {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keys that open and close it. "mod" is ⌘ on a Mac and Ctrl elsewhere. `null` for none. */
  hotkey?: string | null;
  /** Close after choosing. An item can differ with `keepOpen`. */
  closeOnSelect?: boolean;
  /** Where to render. Default: document.body. */
  container?: HTMLElement | null;
}

/**
 * A search field with actions and pages, over the page. Opens with Ctrl+K (⌘K on a Mac).
 *
 *   <CommandPalette items={[{ value: "new", label: "New file", shortcut: "mod+n" }]} onSelect={run} />
 */
export function CommandPalette({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hotkey = COMMAND_HOTKEY,
  closeOnSelect = true,
  container,
  onSelect,
  ...menu
}: CommandPaletteProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const latest = useLatest({ open, setOpen, hotkey });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { hotkey: keys, open: isOpen, setOpen: set } = latest.current;
      if (!keys || event.defaultPrevented || !matchesShortcut(event, keys)) return;
      event.preventDefault();
      set(!isOpen);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [latest]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className={COMMAND_DIALOG_CLASS}
        placement="top"
        showCloseButton={false}
        container={container}
        aria-label={menu.labels?.title ?? COMMAND_LABELS.title}
      >
        <CommandMenu
          {...menu}
          onSelect={(item, event) => {
            onSelect?.(item, event);
            if (closeOnSelect && !item.keepOpen) setOpen(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
