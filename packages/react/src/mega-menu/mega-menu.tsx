import {
  MEGA_MENU_CLOSE_DELAY,
  MEGA_MENU_ICON_PATH,
  MEGA_MENU_OPEN_DELAY,
  attachMegaMenu,
  createHoverIntent,
  cx,
  getMegaMenuPanelClassName,
  getMegaMenuReference,
  isInCollapsedNavbar,
  openLayer,
  type MegaMenuOptions,
} from "@nexa-ui/core";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useFloating } from "../utils/use-floating";
import { useLatest } from "../utils/use-latest";

export interface MegaMenuProps extends MegaMenuOptions, Omit<HTMLAttributes<HTMLLIElement>, "title"> {
  /** The text of the button. */
  label: ReactNode;
  /** One of the pages in it is the current one. */
  active?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Goes over the whole width below the groups. */
  footer?: ReactNode;
}

/**
 * A button in a NavbarNav (or another list) that opens a panel with groups of links.
 *
 *   <NavbarNav>
 *     <MegaMenu label="Products" columns={2}>
 *       <MegaMenuGroup heading="Build">
 *         <MegaMenuLink href="/kit" description="60 components">UI kit</MegaMenuLink>
 *       </MegaMenuGroup>
 *       <MegaMenuAside>…</MegaMenuAside>
 *     </MegaMenu>
 *   </NavbarNav>
 */
export function MegaMenu({
  label,
  active = false,
  width = "full",
  align = "start",
  columns = 3,
  openOn = "click",
  bordered,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  footer,
  className,
  children,
  ...rest
}: MegaMenuProps) {
  const options: MegaMenuOptions = { width, align, columns, openOn, bordered };
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = useId();
  const rootRef = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const latest = useLatest({ open, setOpen, openOn });
  const [intent] = useState(() =>
    createHoverIntent({
      getOptions: () => ({ openDelay: MEGA_MENU_OPEN_DELAY, closeDelay: MEGA_MENU_CLOSE_DELAY }),
      isOpen: () => latest.current.open,
      setOpen: (next) => latest.current.setOpen(next),
    }),
  );
  useEffect(() => () => intent.destroy(), [intent]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return attachMegaMenu(root, {
      isOpen: () => latest.current.open,
      setOpen: (next) => {
        intent.close();
        latest.current.setOpen(next);
      },
      isRtl: () => getComputedStyle(root).direction === "rtl",
    });
  }, [latest, intent]);

  const isInline = () =>
    !!triggerRef.current &&
    isInCollapsedNavbar(triggerRef.current, (element) => getComputedStyle(element as Element).display);
  const hover = openOn === "hover";
  return (
    <li
      {...rest}
      ref={rootRef}
      className={cx("nexa-mega-menu", className)}
      onPointerEnter={(event) => {
        rest.onPointerEnter?.(event);
        if (hover && !isInline()) intent.pointerEnter(event.pointerType);
      }}
      onPointerLeave={(event) => {
        rest.onPointerLeave?.(event);
        if (hover && !isInline()) intent.pointerLeave(event.pointerType);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        id={`${id}-trigger`}
        className={cx("nexa-navbar__link nexa-mega-menu__trigger", active && "nexa-navbar__link--active")}
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => {
          intent.close();
          setOpen(!open);
        }}
      >
        {label}
        <svg
          className="nexa-mega-menu__chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ width: "1em", height: "1em" }}
        >
          <path d={MEGA_MENU_ICON_PATH} />
        </svg>
      </button>
      {open && (
        <MegaMenuPanel
          id={`${id}-panel`}
          labelledBy={`${id}-trigger`}
          options={options}
          triggerRef={triggerRef}
          isInline={isInline}
          onClose={() => setOpen(false)}
          footer={footer}
        >
          {children}
        </MegaMenuPanel>
      )}
    </li>
  );
}

function MegaMenuPanel({
  id,
  labelledBy,
  options,
  triggerRef,
  isInline,
  onClose,
  footer,
  children,
}: {
  id: string;
  labelledBy: string;
  options: MegaMenuOptions;
  triggerRef: { readonly current: HTMLButtonElement | null };
  isInline: () => boolean;
  onClose: () => void;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [inline, setInline] = useState(false);
  const latest = useLatest({ options, onClose, isInline });
  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const measure = () => setInline(latest.current.isInline());
    measure();
    // The bar can get narrow while the panel is open.
    window.addEventListener("resize", measure);
    const closeLayer = openLayer(document, {
      id,
      element: panel,
      getInsideElements: () => [triggerRef.current],
      onEscape: () => {
        latest.current.onClose();
        triggerRef.current?.focus();
      },
      onOutsidePress: () => latest.current.onClose(),
    });
    return () => {
      window.removeEventListener("resize", measure);
      closeLayer();
    };
  }, [id, latest, triggerRef]);
  useLayoutEffect(() => {
    // Back between the links: what the positioning wrote has to go.
    if (inline) panelRef.current?.removeAttribute("style");
  }, [inline]);
  useFloating({
    getReference: useCallback(
      () =>
        triggerRef.current
          ? (getMegaMenuReference(triggerRef.current, latest.current.options) as Element)
          : null,
      [triggerRef, latest],
    ),
    floatingRef: panelRef,
    enabled: !inline,
    revision: options.width,
    placement:
      options.align === "center" ? "bottom" : options.align === "end" ? "bottom-end" : "bottom-start",
    flip: false,
    offset: 6,
  });
  return (
    <div
      ref={panelRef}
      id={id}
      role="group"
      aria-labelledby={labelledBy}
      className={getMegaMenuPanelClassName(options, inline)}
    >
      <div className="nexa-mega-menu__content" style={{ "--_columns": options.columns } as CSSProperties}>
        {children}
      </div>
      {footer && <div className="nexa-mega-menu__footer">{footer}</div>}
    </div>
  );
}

export interface MegaMenuGroupsProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}
/** The groups of links next to each other. */
export function MegaMenuGroups({ className, ...rest }: MegaMenuGroupsProps) {
  return <div {...rest} className={cx("nexa-mega-menu__groups", className)} />;
}

export interface MegaMenuGroupProps extends HTMLAttributes<HTMLElement> {
  heading?: ReactNode;
}
/** Links that belong together, in a MegaMenuGroups. */
export function MegaMenuGroup({ heading, className, children, ...rest }: MegaMenuGroupProps) {
  const id = useId();
  return (
    <div {...rest} className={cx("nexa-mega-menu__group", className)}>
      {heading != null && (
        <p className="nexa-mega-menu__heading" id={id}>
          {heading}
        </p>
      )}
      <ul className="nexa-mega-menu__links" role="list" aria-labelledby={heading != null ? id : undefined}>
        {children}
      </ul>
    </div>
  );
}

export interface MegaMenuLinkProps extends AnchorHTMLAttributes<HTMLElement> {
  icon?: ReactNode;
  description?: ReactNode;
  /** After the text, such as a Badge "New". */
  badge?: ReactNode;
  /** The current page. */
  active?: boolean;
  /** An element of your own, such as a router's link without content: `as={<Link to="/kit" />}`. */
  as?: ReactElement;
}
/** One link in a MegaMenuGroup. */
export function MegaMenuLink({
  icon,
  description,
  badge,
  active,
  as,
  className,
  children,
  ...rest
}: MegaMenuLinkProps) {
  const content = (
    <>
      {icon != null && (
        <span className="nexa-mega-menu__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="nexa-mega-menu__text">
        <span className="nexa-mega-menu__title">
          {children}
          {badge}
        </span>
        {description != null && <span className="nexa-mega-menu__description">{description}</span>}
      </span>
    </>
  );
  const props = {
    ...rest,
    "aria-current": active ? ("page" as const) : undefined,
    className: cx("nexa-mega-menu__link", className),
  };
  return (
    <li>
      {as ? (
        <Slot {...props} overrides={{ children: content }}>
          {as}
        </Slot>
      ) : (
        <a {...props}>{content}</a>
      )}
    </li>
  );
}

export interface MegaMenuAsideProps extends HTMLAttributes<HTMLDivElement> {
  side?: "start" | "end";
}
/** Room for a picture, news or a button, next to the groups. */
export function MegaMenuAside({ side = "end", className, ...rest }: MegaMenuAsideProps) {
  return (
    <div
      {...rest}
      className={cx("nexa-mega-menu__aside", side === "start" && "nexa-mega-menu__aside--start", className)}
    />
  );
}
