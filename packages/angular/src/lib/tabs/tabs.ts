import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
} from "@angular/core";
import {
  createId,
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
  resolveTabsOptions,
  type TabsActivationMode,
  type TabsIconPosition,
  type TabsOptions,
  type TabsOrientation,
  type TabsSize,
  type TabsVariant,
  type TextDirection,
} from "@axe-ui/core";

/**
 *   <axe-tabs [(value)]="tab">
 *     <div axeTabList aria-label="Settings">
 *       <button axeTab value="account">Account</button>
 *       <button axeTab value="password">Password</button>
 *     </div>
 *     <div axeTabPanel value="account">…</div>
 *     <div axeTabPanel value="password">…</div>
 *   </axe-tabs>
 *
 * Without a value, the first enabled tab is selected. Panels stay in the DOM
 * (hidden), so their state survives switching tabs.
 */
@Component({
  selector: "axe-tabs",
  template: "<ng-content />",
  host: {
    "[class]": "className()",
    "[attr.data-orientation]": "resolved().orientation",
    "[attr.dir]": "dir() ?? null",
  },
})
export class AxeTabs {
  readonly variant = input<TabsVariant>();
  readonly size = input<TabsSize>();
  readonly orientation = input<TabsOrientation>();
  readonly activationMode = input<TabsActivationMode>();
  readonly fitted = input(false, { transform: booleanAttribute });
  /** Where icons sit relative to labels: start, end, top or bottom. */
  readonly iconPosition = input<TabsIconPosition>();
  readonly loop = input(true, { transform: booleanAttribute });
  readonly dir = input<TextDirection>();

  /** The selected tab's value. Supports `[(value)]`. */
  readonly value = model<string | undefined>(undefined);

  /** @internal */
  readonly baseId = createId("axe-tabs");

  // forwardRef: AxeTab is declared further down this file. Without it, a dev
  // build (Storybook) reads AxeTab before the class exists and throws.
  private readonly allTabs = contentChildren(forwardRef(() => AxeTab), { descendants: true });
  /** This component's tabs, in order (nested <axe-tabs> have their own). */
  private readonly tabs = computed(() => this.allTabs().filter((tab) => tab.root === this));
  private readonly tabInfo = computed(() =>
    this.tabs().map((t) => ({ value: t.value(), disabled: t.disabled() })),
  );

  protected readonly options = computed<TabsOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    orientation: this.orientation(),
    activationMode: this.activationMode(),
    fitted: this.fitted(),
    iconPosition: this.iconPosition(),
    loop: this.loop(),
    dir: this.dir(),
  }));
  /** @internal */
  readonly resolved = computed(() => resolveTabsOptions(this.options()));
  protected readonly className = computed(() => getTabsClassName(this.options()));

  /** @internal The value whose tab and panel are active. */
  readonly selected = computed(() => this.value() ?? getFocusableTabValue(this.tabInfo(), undefined));
  /** @internal The value whose tab has tabIndex 0. */
  readonly focusable = computed(() => getFocusableTabValue(this.tabInfo(), this.selected()));

  select(value: string): void {
    this.value.set(value);
  }

  /** @internal Arrow/Home/End handling for the tab list. */
  handleKeyDown(event: KeyboardEvent): void {
    const action = getTabsKeyAction(event.key, this.options());
    if (!action || event.defaultPrevented) return;
    const tabs = this.tabs();
    const current = tabs.findIndex((t) => t.element === event.target);
    if (current === -1) return;
    const next = tabs[getNextTabIndex(this.tabInfo(), current, action, this.resolved().loop)];
    if (!next) return;
    event.preventDefault();
    next.element.focus();
    if (this.resolved().activationMode === "automatic") this.select(next.value());
  }
}

/** The row (or column) of tabs. Give it an `aria-label`. */
@Directive({
  selector: "[axeTabList]",
  host: {
    class: "axe-tabs__list",
    "[attr.role]": "attrs().role",
    "[attr.aria-orientation]": "attrs()['aria-orientation']",
    "[attr.data-orientation]": "attrs()['data-orientation']",
    "(keydown)": "root.handleKeyDown($event)",
  },
})
export class AxeTabList {
  protected readonly root = inject(AxeTabs);
  protected readonly attrs = computed(() => getTabListAttributes(this.root.resolved()));
}

/**
 * One tab, on a native <button>. Click, Enter or Space selects it.
 *
 *   <button axeTab value="inbox"><svg axeTabIcon …></svg>Inbox<span axeTabBadge [count]="3"></span></button>
 *   <button axeTab value="home" iconOnly aria-label="Home"><svg axeTabIcon …></svg></button>
 */
@Directive({
  selector: "button[axeTab]",
  host: {
    "[class]": "className()",
    "[attr.type]": "attrs().type",
    "[attr.role]": "attrs().role",
    "[id]": "attrs().id",
    "[attr.aria-selected]": "attrs()['aria-selected']",
    "[attr.aria-controls]": "attrs()['aria-controls']",
    "[attr.tabindex]": "attrs().tabIndex",
    "[disabled]": "attrs().disabled",
    "[attr.data-state]": "attrs()['data-state']",
    "(click)": "root.select(value())",
  },
})
export class AxeTab {
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The tab shows only an icon. Give it an aria-label: the icon is hidden from screen readers. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  /** @internal */
  readonly root = inject(AxeTabs);
  /** @internal */
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  private readonly state = computed(() => ({
    selected: this.root.selected() === this.value(),
    disabled: this.disabled(),
    focusable: this.root.focusable() === this.value(),
    iconOnly: this.iconOnly(),
  }));
  protected readonly className = computed(() => getTabClassName(this.state()));
  protected readonly attrs = computed(() =>
    getTabAttributes(this.state(), getTabIds(this.root.baseId, this.value())),
  );
}

/** The content of one tab; hidden while its tab is not selected. */
@Directive({
  selector: "[axeTabPanel]",
  host: {
    class: "axe-tabs__panel",
    "[attr.role]": "attrs().role",
    "[id]": "attrs().id",
    "[attr.aria-labelledby]": "attrs()['aria-labelledby']",
    "[attr.tabindex]": "attrs().tabIndex",
    "[hidden]": "attrs().hidden",
    "[attr.data-state]": "attrs()['data-state']",
  },
})
export class AxeTabPanel {
  readonly value = input.required<string>();
  private readonly root = inject(AxeTabs);
  protected readonly attrs = computed(() =>
    getTabPanelAttributes(this.root.selected() === this.value(), getTabIds(this.root.baseId, this.value())),
  );
}

/** Marks a tab's icon (any element, e.g. an <svg> or an icon component). Decorative: hidden from screen readers. */
@Directive({
  selector: "[axeTabIcon]",
  host: { class: "axe-tabs__icon", "aria-hidden": "true" },
})
export class AxeTabIcon {}

/**
 * A count or status on a tab. Either project text, `<span axeTabBadge>New</span>`,
 * or pass a number, `<span axeTabBadge [count]="128"></span>`, which shows "99+"
 * above `max` and nothing for 0.
 */
@Component({
  selector: "[axeTabBadge]",
  host: {
    class: "axe-tabs__badge",
    "[hidden]": "count() !== undefined && text() === null",
  },
  // The leading space keeps the tab's accessible name readable ("Inbox 3", not "Inbox3").
  template: ` {{ text() }}<ng-content />`,
})
export class AxeTabBadge {
  readonly count = input<number | undefined>(undefined);
  readonly max = input(99);
  protected readonly text = computed(() => getTabBadgeText(this.count(), this.max()));
}

/** Everything needed for tabs, for one `imports` entry. */
export const AXE_TABS = [AxeTabs, AxeTabList, AxeTab, AxeTabPanel, AxeTabIcon, AxeTabBadge] as const;
