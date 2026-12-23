import {
  cx,
  getFocusableTabValue,
  getNextTabIndex,
  getTabAttributes,
  getTabBadgeText,
  getTabClassName,
  getTabIds,
  getTabListAttributes,
  getTabPanelAttributes,
  getTabsClassName,
  getTabsKeyAction,
  getTabsRadius,
  resolveTabsOptions,
  type TabsOptions,
  type TabsRadius,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";

interface TabsContextValue {
  options: TabsOptions;
  baseId: string;
  /** The value whose tab and panel are active. */
  selected: string | null;
  /** The value whose tab has tabIndex 0. */
  focusable: string | null;
  select: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Tabs>.`);
  return ctx;
}

interface TabInfo {
  value: string;
  disabled: boolean;
  element: HTMLButtonElement;
}

/** This Tabs' own tab buttons in DOM order (not those of nested Tabs). */
function readTabs(root: HTMLElement | null): TabInfo[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"][data-value]'))
    .filter((el) => el.closest(".nexa-tabs") === root)
    .map((element) => ({ value: element.dataset.value ?? "", disabled: element.disabled, element }));
}

export interface TabsProps extends TabsOptions, Omit<HTMLAttributes<HTMLDivElement>, "dir" | "defaultValue"> {
  /** Controlled selected value. */
  value?: string;
  /** Starting value when uncontrolled. Default: the first enabled tab. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Rounding of the corners: "none", "sm", "md", "lg", "full", a number of px, or a size such as "0.4rem". Not for "line". */
  radius?: TabsRadius | (string & {}) | number;
  ref?: Ref<HTMLDivElement>;
}

/**
 *   <Tabs defaultValue="account">
 *     <TabsList aria-label="Settings">
 *       <TabsTrigger value="account">Account</TabsTrigger>
 *       <TabsTrigger value="password">Password</TabsTrigger>
 *     </TabsList>
 *     <TabsPanel value="account">…</TabsPanel>
 *     <TabsPanel value="password">…</TabsPanel>
 *   </Tabs>
 */
export function Tabs({
  variant,
  size,
  orientation,
  activationMode,
  fitted,
  iconPosition,
  loop,
  dir,
  value: valueProp,
  defaultValue,
  onValueChange,
  radius,
  className,
  style,
  ref,
  ...rest
}: TabsProps) {
  const options: TabsOptions = {
    variant,
    size,
    orientation,
    activationMode,
    fitted,
    iconPosition,
    loop,
    dir,
  };
  const [value, setValue] = useControllableState<string | undefined>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange as ((value: string | undefined) => void) | undefined,
  });
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  // Which tabs exist is only known after render, so it is read from the DOM after
  // every render. No dependency list on purpose: tabs can come and go anywhere below.
  // The update is skipped when nothing changed, so this cannot loop.
  const [tabs, setTabs] = useState<Array<{ value: string; disabled: boolean }>>([]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const next = readTabs(rootRef.current).map(({ value, disabled }) => ({ value, disabled }));
    setTabs((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  });

  const selected = value ?? getFocusableTabValue(tabs, undefined);
  const ctx: TabsContextValue = {
    options,
    baseId,
    selected,
    focusable: getFocusableTabValue(tabs, selected),
    select: setValue,
  };

  return (
    <TabsContext.Provider value={ctx}>
      <div
        {...rest}
        ref={mergeRefs(rootRef, ref)}
        dir={dir}
        className={cx(getTabsClassName(options), className)}
        style={{ "--nexa-tabs-radius": getTabsRadius(radius), ...style } as CSSProperties}
        data-orientation={resolveTabsOptions(options).orientation}
      />
    </TabsContext.Provider>
  );
}

export type TabsListProps = HTMLAttributes<HTMLDivElement>;

/** The row (or column) of tabs. Give it an `aria-label` describing the set. */
export function TabsList({ className, onKeyDown, ...props }: TabsListProps) {
  const { options, select } = useTabsContext("TabsList");

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    const action = getTabsKeyAction(event.key, options);
    if (!action || event.defaultPrevented) return;
    const tabs = readTabs(event.currentTarget.closest<HTMLElement>(".nexa-tabs"));
    const current = tabs.findIndex((t) => t.element === event.target);
    if (current === -1) return;
    const next = tabs[getNextTabIndex(tabs, current, action, resolveTabsOptions(options).loop)];
    if (!next) return;
    event.preventDefault();
    next.element.focus();
    if (resolveTabsOptions(options).activationMode === "automatic") select(next.value);
  };

  return (
    <div
      {...props}
      {...getTabListAttributes(options)}
      className={cx("nexa-tabs__list", className)}
      onKeyDown={handleKeyDown}
    />
  );
}

export interface TabsTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "type"> {
  value: string;
  /** An icon, placed by the Tabs' `iconPosition`. Decorative: hidden from screen readers. */
  icon?: ReactNode;
  /**
   * A count or status after the label. Numbers above `badgeMax` show as "99+"; 0 is hidden.
   * It becomes part of the tab's name ("Inbox 3"); pass an aria-label such as
   * "Inbox, 3 unread" if you want it read differently.
   */
  badge?: number | string;
  badgeMax?: number;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * One tab. Click, Enter or Space selects it.
 *
 *   <TabsTrigger value="inbox" icon={<InboxIcon />} badge={3}>Inbox</TabsTrigger>
 *   <TabsTrigger value="home" icon={<HomeIcon />} aria-label="Home" />   icon only: aria-label is required
 */
export function TabsTrigger({
  value,
  disabled,
  icon,
  badge,
  badgeMax,
  className,
  onClick,
  children,
  ...props
}: TabsTriggerProps) {
  const { baseId, selected, focusable, select } = useTabsContext("TabsTrigger");
  const hasLabel = children != null && children !== false && children !== "";
  const state = {
    selected: selected === value,
    disabled,
    focusable: focusable === value,
    iconOnly: icon != null && !hasLabel,
  };
  const badgeText = getTabBadgeText(badge, badgeMax);
  return (
    <button
      {...props}
      {...getTabAttributes(state, getTabIds(baseId, value))}
      data-value={value}
      className={cx(getTabClassName(state), className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) select(value);
      }}
    >
      {icon != null && (
        <span className="nexa-tabs__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {hasLabel && <span className="nexa-tabs__label">{children}</span>}
      {/* The space keeps the accessible name readable ("Inbox 3", not "Inbox3"); flex layout hides it. */}
      {badgeText != null && (
        <>
          {" "}
          <span className="nexa-tabs__badge">{badgeText}</span>
        </>
      )}
    </button>
  );
}

export interface TabsPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
}

/** The content for one tab; hidden while its tab is not selected (it stays mounted, keeping its state). */
export function TabsPanel({ value, className, ...props }: TabsPanelProps) {
  const { baseId, selected } = useTabsContext("TabsPanel");
  return (
    <div
      {...props}
      {...getTabPanelAttributes(selected === value, getTabIds(baseId, value))}
      className={cx("nexa-tabs__panel", className)}
    />
  );
}
