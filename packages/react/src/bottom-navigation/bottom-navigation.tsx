import {
  BOTTOM_NAVIGATION_CLASS,
  attachBottomNavigation,
  cx,
  getBottomNavigationClassName,
  getScrollParent,
  type BottomNavigationOptions,
  type NavbarScroller,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { BadgeAnchor } from "../badge/badge";
import { mergeRefs } from "../utils/merge-refs";
import { Slot } from "../utils/slot";
import { useControllableState } from "../utils/use-controllable-state";

interface BottomNavigationContextValue {
  value: string | null;
  choose: (value: string) => void;
}
const BottomNavigationContext = createContext<BottomNavigationContextValue | null>(null);

export interface BottomNavigationProps
  extends BottomNavigationOptions, Omit<HTMLAttributes<HTMLElement>, "defaultValue"> {
  /** Where you are (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  ref?: Ref<HTMLElement>;
}

/**
 * The main places of an app, at the bottom of a phone. Three to five of them.
 *
 *   <BottomNavigation aria-label="Main" defaultValue="home" hideAbove="md">
 *     <BottomNavigationItem value="home" icon={<Home />}>Home</BottomNavigationItem>
 *   </BottomNavigation>
 */
export function BottomNavigation({
  variant,
  position,
  size,
  showLabels,
  indicator,
  floating,
  hideOnScroll = false,
  hideAbove,
  bordered,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  className,
  children,
  ref,
  ...rest
}: BottomNavigationProps) {
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((value: string | null) => void) | undefined,
  });
  const barRef = useRef<HTMLElement>(null);
  const merged = useMemo(() => mergeRefs(barRef, ref), [ref]);
  useEffect(() => {
    const bar = barRef.current;
    if (!bar || !hideOnScroll) return;
    const scroller = getScrollParent<Element>(
      bar,
      (element) => getComputedStyle(element).overflowY,
      (element) => element.parentElement,
    );
    const stop = attachBottomNavigation(
      bar,
      ((position ?? "fixed") !== "fixed" && scroller ? scroller : window) as unknown as NavbarScroller,
      () => true,
    );
    return () => {
      stop();
      bar.removeAttribute("data-hidden");
    };
  }, [hideOnScroll, position]);
  const context = useMemo(() => ({ value, choose: setValue }), [value, setValue]);
  return (
    <nav
      {...rest}
      ref={merged}
      className={cx(
        getBottomNavigationClassName({
          variant,
          position,
          size,
          showLabels,
          indicator,
          floating,
          hideAbove,
          bordered,
        }),
        className,
      )}
    >
      <ul className={`${BOTTOM_NAVIGATION_CLASS}__items`} role="list">
        <BottomNavigationContext value={context}>{children}</BottomNavigationContext>
      </ul>
    </nav>
  );
}

export interface BottomNavigationItemProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  value: string;
  icon: ReactNode;
  /** The text below the icon. */
  children: ReactNode;
  /** A number or short text on the icon. True for only a dot. */
  badge?: number | string | true;
  /** Says what the badge means, such as "3 new messages". */
  badgeLabel?: string;
  /** Makes it a link. */
  href?: string;
  /** Larger and higher, for the one thing people do most. */
  raised?: boolean;
  disabled?: boolean;
  /** An element of your own, such as a router's link without content: `as={<NavLink to="/" />}`. */
  as?: ReactElement;
}

/** One place in a BottomNavigation. */
export function BottomNavigationItem({
  value,
  icon,
  children,
  badge,
  badgeLabel,
  href,
  raised = false,
  disabled = false,
  as,
  className,
  onClick,
  ...rest
}: BottomNavigationItemProps) {
  const context = useContext(BottomNavigationContext);
  if (!context) throw new Error("<BottomNavigationItem> must be used inside <BottomNavigation>.");
  const content = (
    <>
      <span className={`${BOTTOM_NAVIGATION_CLASS}__icon`}>
        {badge === undefined ? (
          icon
        ) : (
          <BadgeAnchor
            dot={badge === true}
            content={badge === true ? undefined : badge}
            color="danger"
            label={badgeLabel}
          >
            {icon}
          </BadgeAnchor>
        )}
      </span>
      <span className={`${BOTTOM_NAVIGATION_CLASS}__label`}>{children}</span>
    </>
  );
  const props = {
    ...rest,
    className: cx(
      `${BOTTOM_NAVIGATION_CLASS}__item`,
      raised && `${BOTTOM_NAVIGATION_CLASS}__item--raised`,
      className,
    ),
    "aria-current": context.value === value ? ("page" as const) : undefined,
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (disabled) return;
      onClick?.(event);
      if (!event.defaultPrevented) context.choose(value);
    },
  };
  return (
    <li>
      {as ? (
        <Slot {...props} overrides={{ children: content }}>
          {as}
        </Slot>
      ) : href !== undefined ? (
        <a {...props} href={disabled ? undefined : href} aria-disabled={disabled || undefined}>
          {content}
        </a>
      ) : (
        <button type="button" {...props} disabled={disabled}>
          {content}
        </button>
      )}
    </li>
  );
}
