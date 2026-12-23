import {
  NAVBAR_CLOSE_ICON_PATH,
  NAVBAR_LABELS,
  NAVBAR_MENU_ICON_PATH,
  attachNavbar,
  cx,
  getNavbarClassName,
  getNavbarLinkAttributes,
  getNavbarPartClassName,
  getNavbarToggleAttributes,
  getScrollParent,
  resolveNavbarOptions,
  type NavbarLabels,
  type NavbarOptions,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface NavbarProps extends NavbarOptions, HTMLAttributes<HTMLElement> {
  /** Whether the menu of a narrow bar is open (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Address of the main content, such as "#main". Adds a "Skip to content" link for the keyboard. */
  skipTo?: string;
  /** Texts, for translation. */
  labels?: Partial<NavbarLabels>;
  ref?: Ref<HTMLElement>;
}

/**
 * The bar at the top of a site or app. On a narrow bar the links go behind a button.
 *
 *   <Navbar position="sticky">
 *     <NavbarBrand href="/">Acme</NavbarBrand>
 *     <NavbarNav aria-label="Main">
 *       <NavbarLink href="/" active>Home</NavbarLink>
 *       <NavbarLink href="/docs">Docs</NavbarLink>
 *     </NavbarNav>
 *     <NavbarActions><Button>Sign in</Button></NavbarActions>
 *   </Navbar>
 */
export function Navbar({
  variant,
  position,
  size,
  maxWidth,
  linkStyle,
  collapseBelow,
  bordered,
  elevateOnScroll,
  hideOnScroll,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  skipTo,
  labels,
  className,
  children,
  ref,
  ...rest
}: NavbarProps) {
  const options: NavbarOptions = {
    variant,
    position,
    size,
    maxWidth,
    linkStyle,
    collapseBelow,
    bordered,
    elevateOnScroll,
    hideOnScroll,
  };
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const texts = { ...NAVBAR_LABELS, ...labels };
  const contentId = `${useId()}-content`;
  const barRef = useRef<HTMLElement>(null);
  const merged = useMemo(() => mergeRefs(barRef, ref), [ref]);
  const latest = useLatest({ options, open, close: () => setOpen(false) });

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    return attachNavbar(bar, {
      getOptions: () => latest.current.options,
      scroller:
        getScrollParent<HTMLElement>(
          bar,
          (element) => getComputedStyle(element).overflowY,
          // The page itself scrolls through the window.
          (element) => (element.parentElement === document.body ? null : element.parentElement),
        ) ?? window,
      isOpen: () => latest.current.open,
      onClose: () => latest.current.close(),
    });
  }, [latest]);

  return (
    <header {...rest} ref={merged} className={cx(getNavbarClassName(options, open), className)}>
      {skipTo && (
        <a className="nexa-navbar__skip" href={skipTo}>
          {texts.skip}
        </a>
      )}
      <div className="nexa-navbar__inner" id={contentId}>
        {children}
        {resolveNavbarOptions(options).collapseBelow !== "never" && (
          <button
            type="button"
            className="nexa-navbar__toggle"
            {...getNavbarToggleAttributes(open, contentId, texts)}
            onClick={() => setOpen(!open)}
          >
            <PathIcon d={open ? NAVBAR_CLOSE_ICON_PATH : NAVBAR_MENU_ICON_PATH} />
          </button>
        )}
      </div>
    </header>
  );
}

export interface NavbarBrandProps extends AnchorHTMLAttributes<HTMLElement> {
  /** Use the child element, such as a router's link, instead of an `<a>`. */
  asChild?: boolean;
  ref?: Ref<HTMLElement>;
}

/** Logo and name. A link with an `href`. */
export function NavbarBrand({ asChild = false, className, children, ref, ...rest }: NavbarBrandProps) {
  const props = { ...rest, className: cx("nexa-navbar__brand", className) };
  if (asChild)
    return (
      <Slot {...props} ref={ref}>
        {children as ReactElement}
      </Slot>
    );
  return rest.href === undefined ? (
    <span {...props} ref={ref}>
      {children}
    </span>
  ) : (
    <a {...props} ref={ref as Ref<HTMLAnchorElement>}>
      {children}
    </a>
  );
}

export interface NavbarNavProps extends HTMLAttributes<HTMLElement> {
  align?: "start" | "center" | "end";
  /** Goes behind the button when the bar is narrow. */
  collapse?: boolean;
  ref?: Ref<HTMLElement>;
}

/** The list of links. Give it an `aria-label` when the page has more navigations. */
export function NavbarNav({
  align = "start",
  collapse = true,
  className,
  children,
  ...rest
}: NavbarNavProps) {
  return (
    <nav {...rest} className={cx(getNavbarPartClassName("nav", collapse, align), className)}>
      <ul className="nexa-navbar__list" role="list">
        {children}
      </ul>
    </nav>
  );
}

export interface NavbarLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The current page. */
  active?: boolean;
  disabled?: boolean;
  /** Use the child element, such as a router's link, instead of an `<a>`. */
  asChild?: boolean;
  ref?: Ref<HTMLElement>;
}

/** One link in a NavbarNav. */
export function NavbarLink({
  active = false,
  disabled = false,
  asChild = false,
  className,
  href,
  onClick,
  children,
  ref,
  ...rest
}: NavbarLinkProps) {
  const attrs = getNavbarLinkAttributes({ active, disabled });
  const props = {
    ...rest,
    ...attrs,
    className: cx(attrs.className, className),
    onClick: disabled ? undefined : onClick,
  };
  return (
    <li>
      {asChild ? (
        <Slot {...props} ref={ref}>
          {children as ReactElement}
        </Slot>
      ) : (
        // A link has no `disabled`. Without an address it can't be followed or focused.
        <a
          {...props}
          href={disabled ? undefined : href}
          role={disabled ? "link" : undefined}
          ref={ref as Ref<HTMLAnchorElement>}
        >
          {children}
        </a>
      )}
    </li>
  );
}

/** Anything else in a NavbarNav, such as a menu. The class `nexa-navbar__link` makes a button look like the links. */
export function NavbarItem(props: HTMLAttributes<HTMLLIElement>) {
  return <li {...props} />;
}

export interface NavbarActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Goes behind the button when the bar is narrow. */
  collapse?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** Buttons, search or an avatar at the end. */
export function NavbarActions({ collapse = false, className, ...rest }: NavbarActionsProps) {
  return <div {...rest} className={cx(getNavbarPartClassName("actions", collapse), className)} />;
}
