import {
  SIDEBAR_CHEVRON_ICON_PATH,
  SIDEBAR_LABELS,
  SIDEBAR_NARROW_BELOW,
  SIDEBAR_SHORTCUT,
  SIDEBAR_TRIGGER_ICON_PATH,
  attachSidebarTips,
  cx,
  getSidebarAttributes,
  getSidebarButtonAttributes,
  getSidebarLayerClassName,
  getSidebarToggle,
  getSidebarTriggerAttributes,
  isSidebarRail,
  isSidebarShown,
  matchesShortcut,
  openSidebarLayer,
  watchNarrow,
  type SidebarLabels,
  type SidebarOptions,
  type SidebarState,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

interface SidebarContextValue extends SidebarState {
  id: string;
  options: SidebarOptions;
  setOptions: (options: SidebarOptions) => void;
  setCollapsed: (collapsed: boolean) => void;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}
const SidebarContext = createContext<SidebarContextValue | null>(null);

function useSidebarContext(component: string): SidebarContextValue {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <SidebarLayout>.`);
  return ctx;
}

export interface SidebarLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Collapsed, when there is room for it (controlled). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Open over the content, on a narrow layout (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** A layout narrower than this, in px, shows the sidebar over the content. */
  narrowBelow?: number;
  /** Keys that open and close the sidebar. `null` for none. */
  shortcut?: string | null;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Holds a sidebar and the content next to it.
 *
 *   <SidebarLayout>
 *     <Sidebar>
 *       <SidebarHeader>Acme</SidebarHeader>
 *       <SidebarContent aria-label="Main">
 *         <SidebarGroup label="Shop">
 *           <SidebarItem icon={<HomeIcon />} href="/" active>Home</SidebarItem>
 *           <SidebarSubmenu icon={<BoxIcon />} label="Products">
 *             <SidebarItem href="/products">All products</SidebarItem>
 *           </SidebarSubmenu>
 *         </SidebarGroup>
 *       </SidebarContent>
 *     </Sidebar>
 *     <SidebarMain><SidebarTrigger /> …</SidebarMain>
 *   </SidebarLayout>
 */
export function SidebarLayout({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  narrowBelow = SIDEBAR_NARROW_BELOW,
  shortcut = SIDEBAR_SHORTCUT,
  className,
  ref,
  ...rest
}: SidebarLayoutProps) {
  const [collapsed, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
  });
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [narrow, setNarrow] = useState(false);
  const [options, setOptions] = useState<SidebarOptions>({});
  const id = `${useId()}-sidebar`;
  const layoutRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(layoutRef, ref), [ref]);

  const context = useMemo<SidebarContextValue>(() => {
    const state = { narrow, collapsed, open };
    return {
      ...state,
      id,
      options,
      setOptions,
      setCollapsed,
      setOpen,
      toggle: () => {
        const next = getSidebarToggle(state);
        if (next.type === "open") setOpen(next.value);
        else setCollapsed(next.value);
      },
    };
  }, [narrow, collapsed, open, id, options, setCollapsed, setOpen]);
  const latest = useLatest({ narrowBelow, shortcut, toggle: context.toggle });

  useEffect(() => watchNarrow(layoutRef.current, () => latest.current.narrowBelow, setNarrow), [latest]);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const { shortcut: keys, toggle } = latest.current;
      // In a text editor these keys usually mean bold.
      if ((event.target as HTMLElement).isContentEditable) return;
      if (!keys || event.defaultPrevented || !matchesShortcut(event, keys)) return;
      event.preventDefault();
      toggle();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [latest]);

  return (
    <SidebarContext.Provider value={context}>
      <div {...rest} ref={merged} className={cx("nexa-sidebar-layout", className)} />
    </SidebarContext.Provider>
  );
}

export interface SidebarProps extends SidebarOptions, HTMLAttributes<HTMLDivElement> {
  /** Name of the sidebar while it is open over the content. */
  label?: string;
  ref?: Ref<HTMLDivElement>;
}

/** The sidebar itself. */
export function Sidebar({
  side,
  variant,
  collapsible,
  size,
  label = "Sidebar",
  className,
  onClick,
  ref,
  ...rest
}: SidebarProps) {
  const ctx = useSidebarContext("Sidebar");
  const { id, narrow, open, setOpen, setOptions } = ctx;
  const options = useMemo(() => ({ side, variant, collapsible, size }), [side, variant, collapsible, size]);
  const panelRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(panelRef, ref), [ref]);
  const rail = isSidebarRail(ctx, options);
  const latest = useLatest({ rail, close: () => setOpen(false) });
  const over = narrow && open;

  // The trigger is outside this component, and has to know what "collapsed" means here.
  useLayoutEffect(() => setOptions(options), [setOptions, options]);

  useEffect(() => {
    const panel = panelRef.current;
    return panel ? attachSidebarTips(panel, () => latest.current.rail) : undefined;
  }, [latest]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!over || !panel) return;
    return openSidebarLayer(document, panel, { id, onClose: () => latest.current.close() });
  }, [over, id, latest]);

  return (
    <div
      className={getSidebarLayerClassName(options, ctx)}
      onClick={(event) => {
        // The dimmed part next to the sidebar.
        if (over && event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        {...rest}
        {...getSidebarAttributes(id, ctx, label)}
        ref={merged}
        className={cx("nexa-sidebar", className)}
        onClick={(event) => {
          onClick?.(event);
          // After following a link the content is what you want to see.
          if (over && (event.target as Element).closest("a[href]")) setOpen(false);
        }}
      />
    </div>
  );
}

/** What stays at the top: a logo, a search field. */
export function SidebarHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx("nexa-sidebar__header", className)} />;
}

/** What stays at the bottom: the user, settings. */
export function SidebarFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx("nexa-sidebar__footer", className)} />;
}

/** The navigation; scrolls when it is long. Give it an `aria-label` when the page has more navigations. */
export function SidebarContent({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <nav {...rest} className={cx("nexa-sidebar__content", className)} />;
}

export interface SidebarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Heading above the rows. */
  label?: ReactNode;
  /** The heading opens and closes the rows. */
  collapsible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Rows that belong together. */
export function SidebarGroup({
  label,
  collapsible = false,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  className,
  children,
  ...rest
}: SidebarGroupProps) {
  const ctx = useSidebarContext("SidebarGroup");
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = useId();
  // In a strip of icons there is no heading to open it with.
  const shown = !collapsible || open || isSidebarRail(ctx, ctx.options);
  const text = (
    <span className="nexa-sidebar__group-text" id={`${id}-label`}>
      {label}
    </span>
  );
  return (
    <div {...rest} className={cx("nexa-sidebar__group", className)}>
      {label != null &&
        (collapsible ? (
          <button
            type="button"
            className="nexa-sidebar__group-label"
            aria-expanded={shown}
            aria-controls={`${id}-list`}
            onClick={() => setOpen(!open)}
          >
            {text}
            <Chevron />
          </button>
        ) : (
          <div className="nexa-sidebar__group-label">{text}</div>
        ))}
      <ul
        className="nexa-sidebar__list"
        role="list"
        id={`${id}-list`}
        aria-labelledby={label != null ? `${id}-label` : undefined}
        hidden={!shown}
      >
        {children}
      </ul>
    </div>
  );
}

function Chevron() {
  return (
    <span className="nexa-sidebar__chevron">
      <PathIcon d={SIDEBAR_CHEVRON_ICON_PATH} />
    </span>
  );
}

/** The inside of every row. */
function RowContent({
  icon,
  badge,
  children,
}: {
  icon?: ReactNode;
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      {icon != null && <span className="nexa-sidebar__icon">{icon}</span>}
      <span className="nexa-sidebar__label">{children}</span>
      {badge != null && <span className="nexa-sidebar__badge">{badge}</span>}
    </>
  );
}

export interface SidebarItemProps extends Omit<AnchorHTMLAttributes<HTMLElement>, "onClick"> {
  /** Before the text. It is all that is left in a strip of icons. */
  icon?: ReactNode;
  /** After the text: a number or a Badge. */
  badge?: ReactNode;
  /** The current page. */
  active?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  /** Use the child element, such as a router's link, instead of an `<a>`. */
  asChild?: boolean;
  ref?: Ref<HTMLElement>;
}

/** One row: a link with an `href`, else a button. */
export function SidebarItem({
  icon,
  badge,
  active = false,
  disabled = false,
  asChild = false,
  href,
  onClick,
  className,
  children,
  ref,
  ...rest
}: SidebarItemProps) {
  const attrs = getSidebarButtonAttributes({ active, disabled });
  const props = {
    ...rest,
    ...attrs,
    className: cx(attrs.className, className),
    onClick: disabled ? undefined : onClick,
  };
  const content = (inner: ReactNode) => (
    <RowContent icon={icon} badge={badge}>
      {inner}
    </RowContent>
  );
  if (asChild) {
    const child = children as ReactElement<{ children?: ReactNode }>;
    return (
      <li>
        <Slot {...props} ref={ref} overrides={{ children: content(child.props.children) }}>
          {child}
        </Slot>
      </li>
    );
  }
  return (
    <li>
      {href !== undefined ? (
        // A link has no `disabled`. Without an address it can't be followed or focused.
        <a
          {...props}
          href={disabled ? undefined : href}
          role={disabled ? "link" : undefined}
          ref={ref as Ref<HTMLAnchorElement>}
        >
          {content(children)}
        </a>
      ) : (
        <button {...props} type="button" disabled={disabled} ref={ref as Ref<HTMLButtonElement>}>
          {content(children)}
        </button>
      )}
    </li>
  );
}

export interface SidebarSubmenuProps extends Omit<HTMLAttributes<HTMLLIElement>, "children"> {
  label: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The rows inside. */
  children?: ReactNode;
}

/** A row that opens more rows below it. */
export function SidebarSubmenu({
  label,
  icon,
  badge,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
  ...rest
}: SidebarSubmenuProps) {
  const ctx = useSidebarContext("SidebarSubmenu");
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = `${useId()}-sub`;
  const rail = isSidebarRail(ctx, ctx.options);
  return (
    <li {...rest}>
      <button
        type="button"
        className="nexa-sidebar__button"
        aria-expanded={open && !rail}
        aria-controls={id}
        onClick={() => {
          if (rail) {
            // No room for the rows: make it.
            ctx.setCollapsed(false);
            setOpen(true);
          } else setOpen(!open);
        }}
      >
        <RowContent icon={icon} badge={badge}>
          {label}
        </RowContent>
        <Chevron />
      </button>
      <ul className="nexa-sidebar__sub" role="list" id={id} hidden={!open}>
        {children}
      </ul>
    </li>
  );
}

/** The content next to the sidebar. */
export function SidebarMain({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <main {...rest} className={cx("nexa-sidebar-main", className)} />;
}

export interface SidebarTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Texts, for translation. */
  labels?: Partial<SidebarLabels>;
  ref?: Ref<HTMLButtonElement>;
}

/** Opens and closes the sidebar. Can stand anywhere in the layout. */
export function SidebarTrigger({ labels, className, onClick, children, ...rest }: SidebarTriggerProps) {
  const ctx = useSidebarContext("SidebarTrigger");
  // A strip of icons is on screen, but closed for this button.
  const shown = isSidebarShown(ctx, ctx.options) && !isSidebarRail(ctx, ctx.options);
  return (
    <button
      type="button"
      {...getSidebarTriggerAttributes(ctx.id, shown, { ...SIDEBAR_LABELS, ...labels })}
      {...rest}
      className={cx("nexa-sidebar-trigger", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) ctx.toggle();
      }}
    >
      {children ?? <PathIcon d={SIDEBAR_TRIGGER_ICON_PATH} />}
    </button>
  );
}

/** The state of the sidebar, for your own parts inside a SidebarLayout. */
export function useSidebar() {
  const { narrow, collapsed, open, setCollapsed, setOpen, toggle } = useSidebarContext("useSidebar");
  return { narrow, collapsed, open, setCollapsed, setOpen, toggle };
}
