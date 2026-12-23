import {
  MENU_CHECK_ICON_PATH,
  MENU_CHEVRON_ICON_PATH,
  attachMenu,
  createPointReference,
  cx,
  focusAfterTabOut,
  getMenuAttributes,
  getMenuClassName,
  getMenuClickFocus,
  getMenuIds,
  getMenuItemAttributes,
  getMenuItemClassName,
  getMenuTriggerAttributes,
  getMenuTriggerKeyFocus,
  openLayer,
  shouldRestoreFocus,
  type FloatingOptions,
  type FloatingReference,
  type MenuIds,
  type MenuInitialFocus,
  type MenuItemColor,
  type MenuItemType,
  type MenuOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { Button, type ButtonProps } from "../button/button";
import { labelByTrigger, repairFocus } from "../utils/dom";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";

/** One menu: the root, or one submenu. */
interface MenuContextValue {
  open: boolean;
  submenu: boolean;
  ids: MenuIds;
  /** How it was opened; a new object every time, so opening again moves focus again. */
  request: { focus: MenuInitialFocus };
  openMenu: (focus: MenuInitialFocus, reference?: FloatingReference) => void;
  /** Closes this menu only. */
  close: () => void;
  /** Closes the whole tree and gives focus back to the root's trigger. */
  closeAll: () => void;
  /** Tab: closes the whole tree and moves on from the trigger. */
  tabOut: (panel: HTMLElement, shiftKey: boolean) => void;
  /** The button or item that opens it. */
  triggerRef: RefObject<HTMLElement | null>;
  getReference: () => FloatingReference | null;
}

const MenuContext = createContext<MenuContextValue | null>(null);

function useMenuContext(component: string): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Menu>.`);
  return ctx;
}

/** Which submenu of an open menu is open. Lives in the menu's panel, so it resets when that closes. */
interface MenuLevelValue {
  sub: { itemId: string; focus: MenuInitialFocus } | null;
  setSub: (itemId: string | null, focus: MenuInitialFocus) => void;
}
const MenuLevelContext = createContext<MenuLevelValue | null>(null);

export interface MenuProps {
  /** Controlled open state. */
  open?: boolean;
  /** Starting state when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * Root of a menu of actions. Holds the open state and shares it with the parts:
 *
 *   <Menu>
 *     <MenuTrigger>Actions</MenuTrigger>
 *     <MenuContent>
 *       <MenuItem onClick={edit} shortcut="Ctrl+E">Edit</MenuItem>
 *       <MenuSub>
 *         <MenuSubTrigger>Share</MenuSubTrigger>
 *         <MenuSubContent>…</MenuSubContent>
 *       </MenuSub>
 *       <MenuSeparator />
 *       <MenuItem color="danger" onClick={remove}>Delete</MenuItem>
 *     </MenuContent>
 *   </Menu>
 *
 * For a right-click menu use <ContextMenuTrigger> around an area instead of
 * <MenuTrigger>. A menu is for actions; to pick a form value use a select.
 */
export function Menu({ open: openProp, defaultOpen = false, onOpenChange, children }: MenuProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const baseId = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const [request, setRequest] = useState<{ focus: MenuInitialFocus; reference?: FloatingReference }>({
    focus: "none",
  });

  const value = useMemo<MenuContextValue>(() => {
    const close = () => setOpen(false);
    return {
      open,
      submenu: false,
      ids: getMenuIds(baseId),
      request,
      openMenu: (focus, reference) => {
        setRequest({ focus, reference });
        setOpen(true);
      },
      close,
      closeAll: () => {
        // Before closing: focus may be in a submenu that disappears together with this menu.
        triggerRef.current?.focus({ preventScroll: true });
        close();
      },
      tabOut: (panel, shiftKey) => {
        if (triggerRef.current) focusAfterTabOut(document, panel, triggerRef.current, shiftKey);
        close();
      },
      triggerRef,
      getReference: () => request.reference ?? triggerRef.current,
    };
  }, [open, setOpen, baseId, request]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export interface MenuTriggerProps extends ButtonProps {
  /** Use the child element as the trigger instead of rendering a Button. */
  asChild?: boolean;
}

/** A Button that opens the menu (click, Enter, Space, arrow down/up). `asChild` uses your own element. */
export function MenuTrigger({ asChild = false, children, ref, ...props }: MenuTriggerProps) {
  const { open, ids, openMenu, close, triggerRef } = useMenuContext("MenuTrigger");
  const own = {
    id: ids.trigger,
    ...getMenuTriggerAttributes(open, ids),
    onClick: (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (open) close();
      else openMenu(getMenuClickFocus(event));
    },
    onKeyDown: (event: ReactKeyboardEvent) => {
      const focus = getMenuTriggerKeyFocus(event.key);
      if (!focus || event.defaultPrevented) return;
      event.preventDefault();
      openMenu(focus);
    },
  };
  return (
    <Slot {...own} ref={triggerRef}>
      {asChild ? (
        <Slot {...props} ref={ref as Ref<HTMLElement>}>
          {children as ReactElement}
        </Slot>
      ) : (
        <Button {...props} ref={ref}>
          {children}
        </Button>
      )}
    </Slot>
  );
}

/** An area whose right-click (or long press, or Shift+F10) opens the menu at the pointer. */
export function ContextMenuTrigger({
  onContextMenu,
  ref,
  ...props
}: HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> }) {
  const { open, openMenu } = useMenuContext("ContextMenuTrigger");
  return (
    <div
      {...props}
      ref={ref}
      data-state={open ? "open" : "closed"}
      onContextMenu={(event) => {
        onContextMenu?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        // From the keyboard there is no pointer: browsers report button 0 instead of 2.
        openMenu(event.button === 2 ? "none" : "first", createPointReference(event.clientX, event.clientY));
      }}
    />
  );
}

export interface MenuContentProps
  extends MenuOptions, FloatingOptions, Omit<HTMLAttributes<HTMLDivElement>, "role"> {
  /** Where to render. Default: document.body. */
  container?: HTMLElement | null;
}

/** The menu itself, rendered into document.body while open. */
export function MenuContent({ container, ...props }: MenuContentProps) {
  const { open } = useMenuContext("MenuContent");
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <MenuPanel placement="bottom-start" offset={4} {...props} />,
    container ?? document.body,
  );
}

export interface PointMenuProps extends MenuContentProps {
  /** Where it is, and which item gets focus. Give the menu a new `key` for another place. */
  reference: FloatingReference;
  focus: MenuInitialFocus;
  onClose: () => void;
}

/** @internal A menu at a point, without a trigger. Open as long as it is rendered. For the rows of a DataTable. */
export function PointMenu({ reference, focus, onClose, ...props }: PointMenuProps) {
  const baseId = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const [request] = useState({ focus });
  const latest = useLatest(onClose);
  const value = useMemo<MenuContextValue>(() => {
    const close = () => latest.current();
    return {
      open: true,
      submenu: false,
      ids: getMenuIds(baseId),
      request,
      openMenu: () => {},
      close,
      closeAll: close,
      tabOut: close,
      triggerRef,
      getReference: () => reference,
    };
  }, [baseId, request, latest, reference]);
  return (
    <MenuContext.Provider value={value}>
      <MenuContent {...props} />
    </MenuContext.Provider>
  );
}

/** Lives only while the menu is open. Used for the root and for submenus. */
function MenuPanel({
  size,
  loop,
  matchTriggerWidth,
  placement,
  offset,
  crossOffset,
  flip,
  shift,
  collisionPadding,
  strategy,
  mirrorInRtl,
  className,
  children,
  ...rest
}: Omit<MenuContentProps, "container"> & { mirrorInRtl?: boolean }) {
  const ctx = useMenuContext("MenuContent");
  const { ids, submenu, request, triggerRef, getReference } = ctx;
  const panelRef = useRef<HTMLDivElement>(null);
  const [sub, setSubState] = useState<MenuLevelValue["sub"]>(null);
  const setSub = useCallback((itemId: string | null, focus: MenuInitialFocus) => {
    // Hovering asks again and again; keep the state when nothing changes.
    setSubState((old) => {
      if (itemId === null) return null;
      return old?.itemId === itemId && focus === "none" ? old : { itemId, focus };
    });
  }, []);
  const latest = useLatest({ loop, close: ctx.close, tabOut: ctx.tabOut });

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const getTrigger = () => triggerRef.current ?? previouslyFocused;
    labelByTrigger(panel, triggerRef.current);
    const closeLayer = openLayer(document, {
      id: ids.menu,
      element: panel,
      getInsideElements: () => [triggerRef.current],
      onEscape: () => latest.current.close(),
      onOutsidePress: () => latest.current.close(),
    });
    return () => {
      closeLayer();
      if (!shouldRestoreFocus(document, panel)) return;
      const target = getTrigger();
      if (panel.contains(document.activeElement)) target?.focus({ preventScroll: true });
      repairFocus(target);
    };
  }, [ids.menu, triggerRef, latest]);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    return attachMenu(panel, {
      submenu,
      initialFocus: request.focus,
      getLoop: () => latest.current.loop ?? true,
      dir: getComputedStyle(panel).direction === "rtl" ? "rtl" : "ltr",
      onClose: () => latest.current.close(),
      onTab: (shiftKey) => latest.current.tabOut(panel, shiftKey),
      onSubmenuChange: setSub,
    });
  }, [submenu, request, setSub, latest]);

  useFloating({
    getReference,
    floatingRef: panelRef,
    placement,
    offset,
    crossOffset,
    flip,
    shift,
    collisionPadding,
    strategy,
    mirrorInRtl,
  });

  const level = useMemo(() => ({ sub, setSub }), [sub, setSub]);
  return (
    <div
      {...getMenuAttributes(ids)}
      {...rest}
      ref={panelRef}
      className={cx(getMenuClassName({ size, loop, matchTriggerWidth }), className)}
    >
      <MenuLevelContext.Provider value={level}>{children}</MenuLevelContext.Provider>
    </div>
  );
}

interface MenuItemBaseProps extends Omit<AnchorHTMLAttributes<HTMLElement>, "color" | "type"> {
  /** Decorative icon before the text. */
  icon?: ReactNode;
  /** Hint at the end, e.g. "Ctrl+C". Only shown: listening for the keys is up to the app. */
  shortcut?: ReactNode;
  color?: MenuItemColor;
  disabled?: boolean;
  /** Indents the text to line up with items that have an icon. */
  inset?: boolean;
  /** Text for jumping to the item by typing, when it differs from the visible text. */
  textValue?: string;
  ref?: Ref<HTMLElement>;
}

/** What all kinds of items share. Internal. */
function BaseItem({
  type = "item",
  checked,
  closeOnSelect,
  indicator,
  chevron,
  icon,
  shortcut,
  color,
  disabled,
  inset,
  textValue,
  href,
  className,
  children,
  onClick,
  onSelected,
  ref,
  ...rest
}: MenuItemBaseProps & {
  type?: MenuItemType;
  checked?: boolean;
  closeOnSelect: boolean;
  indicator?: ReactNode;
  chevron?: boolean;
  onSelected?: () => void;
}) {
  const { closeAll } = useMenuContext("MenuItem");
  const props = {
    ...rest,
    ...getMenuItemAttributes({ type, checked, disabled }),
    "data-text-value": textValue,
    className: cx(getMenuItemClassName({ color, inset }), className),
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event as MouseEvent<HTMLAnchorElement>);
      onSelected?.();
      if (closeOnSelect) closeAll();
    },
  };
  const content = (
    <>
      {indicator !== undefined && (
        <span className="nexa-menu__item-indicator" aria-hidden="true">
          {indicator}
        </span>
      )}
      {icon != null && (
        <span className="nexa-menu__item-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="nexa-menu__item-label">{children}</span>
      {shortcut != null && <span className="nexa-menu__item-shortcut">{shortcut}</span>}
      {chevron && (
        <span className="nexa-menu__item-chevron" aria-hidden="true">
          <PathIcon d={MENU_CHEVRON_ICON_PATH} />
        </span>
      )}
    </>
  );
  // A link stays a real link, so "open in new tab" works.
  return href !== undefined ? (
    <a {...props} href={disabled ? undefined : href} ref={ref as Ref<HTMLAnchorElement>}>
      {content}
    </a>
  ) : (
    <button
      {...(props as HTMLAttributes<HTMLButtonElement>)}
      type="button"
      ref={ref as Ref<HTMLButtonElement>}
    >
      {content}
    </button>
  );
}

export interface MenuItemProps extends MenuItemBaseProps {
  /** Close the menu after the click. Default: true. */
  closeOnSelect?: boolean;
}

/** An action. With `href` it is a real link. */
export function MenuItem({ closeOnSelect = true, ...props }: MenuItemProps) {
  return <BaseItem {...props} closeOnSelect={closeOnSelect} />;
}

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, "href" | "icon"> {
  /** Controlled state. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/** A setting that is on or off. The menu stays open, so several can be changed. */
export function MenuCheckboxItem({
  checked: checkedProp,
  defaultChecked = false,
  onCheckedChange,
  closeOnSelect = false,
  ...props
}: MenuCheckboxItemProps) {
  const [checked, setChecked] = useControllableState({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange: onCheckedChange,
  });
  return (
    <BaseItem
      {...props}
      type="checkbox"
      checked={checked}
      closeOnSelect={closeOnSelect}
      onSelected={() => setChecked(!checked)}
      indicator={checked ? <PathIcon d={MENU_CHECK_ICON_PATH} /> : null}
    />
  );
}

interface MenuRadioContextValue {
  value: string | null;
  setValue: (value: string) => void;
}
const MenuRadioContext = createContext<MenuRadioContextValue | null>(null);

export interface MenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Heading above the items; names the group. */
  label?: ReactNode;
}

/** Related items, with an optional heading. */
export function MenuGroup({ label, children, ...props }: MenuGroupProps) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={label != null ? labelId : undefined} {...props}>
      {label != null && (
        <div id={labelId} className="nexa-menu__group-label">
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

export interface MenuRadioGroupProps extends Omit<MenuGroupProps, "defaultValue"> {
  /** Controlled value. `null` means nothing is chosen. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

/** Items of which one is chosen. */
export function MenuRadioGroup({ value, defaultValue = null, onValueChange, ...props }: MenuRadioGroupProps) {
  const [current, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: (next) => next !== null && onValueChange?.(next),
  });
  const context = useMemo(() => ({ value: current, setValue: setCurrent }), [current, setCurrent]);
  return (
    <MenuRadioContext.Provider value={context}>
      <MenuGroup {...props} />
    </MenuRadioContext.Provider>
  );
}

export interface MenuRadioItemProps extends Omit<MenuItemProps, "href" | "icon"> {
  value: string;
}

/** One choice of a MenuRadioGroup. The menu stays open unless `closeOnSelect` is set. */
export function MenuRadioItem({ value, closeOnSelect = false, ...props }: MenuRadioItemProps) {
  const group = useContext(MenuRadioContext);
  if (!group) throw new Error("<MenuRadioItem> must be used inside <MenuRadioGroup>.");
  const checked = group.value === value;
  return (
    <BaseItem
      {...props}
      type="radio"
      checked={checked}
      closeOnSelect={closeOnSelect}
      onSelected={() => group.setValue(value)}
      indicator={checked ? <span className="nexa-menu__item-dot" /> : null}
    />
  );
}

/** A line between groups of items. */
export function MenuSeparator({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="separator" {...props} className={cx("nexa-menu__separator", className)} />;
}

/** Wraps a MenuSubTrigger and its MenuSubContent. Submenus can be nested further. */
export function MenuSub({ children }: { children?: ReactNode }) {
  const parent = useMenuContext("MenuSub");
  const level = useContext(MenuLevelContext);
  const baseId = useId();
  const triggerRef = useRef<HTMLElement>(null);
  const ids = useMemo(() => getMenuIds(baseId), [baseId]);
  const sub = level?.sub?.itemId === ids.trigger ? level.sub : null;
  const setSub = level?.setSub;

  const value = useMemo<MenuContextValue>(
    () => ({
      open: sub !== null,
      submenu: true,
      ids,
      request: sub ?? { focus: "none" },
      openMenu: (focus) => setSub?.(ids.trigger, focus),
      close: () => setSub?.(null, "none"),
      closeAll: parent.closeAll,
      tabOut: parent.tabOut,
      triggerRef,
      getReference: () => triggerRef.current,
    }),
    [sub, ids, setSub, parent.closeAll, parent.tabOut],
  );
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export type MenuSubTriggerProps = Omit<MenuItemBaseProps, "href" | "shortcut">;

/** The item that opens the submenu: on hover, click, Enter or arrow right. */
export function MenuSubTrigger({ ref, ...props }: MenuSubTriggerProps) {
  const { open, ids, triggerRef } = useMenuContext("MenuSubTrigger");
  const mergedRef = useMemo(() => mergeRefs<HTMLElement>(ref, triggerRef), [ref, triggerRef]);
  // attachMenu (on the parent menu) watches this item and opens the submenu.
  return (
    <BaseItem
      {...props}
      {...getMenuTriggerAttributes(open, ids)}
      id={ids.trigger}
      ref={mergedRef}
      closeOnSelect={false}
      chevron
    />
  );
}

/** The submenu's panel, next to its item. */
export function MenuSubContent({ container, ...props }: MenuContentProps) {
  const { open } = useMenuContext("MenuSubContent");
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    // -5: the first item lines up with the item that opened it (padding + border).
    <MenuPanel placement="right-start" offset={2} crossOffset={-5} mirrorInRtl {...props} />,
    container ?? document.body,
  );
}
