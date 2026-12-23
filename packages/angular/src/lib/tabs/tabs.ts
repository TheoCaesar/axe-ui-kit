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
  getTabsRadius,
  resolveTabsOptions,
  type TabsActivationMode,
  type TabsIconPosition,
  type TabsOptions,
  type TabsOrientation,
  type TabsRadius,
  type TabsSize,
  type TabsVariant,
  type TextDirection,
} from "@nexa-ui/core";

/**
 *   <nexa-tabs [(value)]="tab">
 *     <div nexaTabList aria-label="Settings">
 *       <button nexaTab value="account">Account</button>
 *       <button nexaTab value="password">Password</button>
 *     </div>
 *     <div nexaTabPanel value="account">…</div>
 *     <div nexaTabPanel value="password">…</div>
 *   </nexa-tabs>
 *
 * Without a value, the first enabled tab is selected. Panels stay in the DOM
 * (hidden), so their state survives switching tabs.
 */
@Component({
  selector: "nexa-tabs",
  template: "<ng-content />",
  host: {
    "[class]": "className()",
    "[style.--nexa-tabs-radius]": "radiusValue()",
    "[attr.data-orientation]": "resolved().orientation",
    "[attr.dir]": "dir() ?? null",
  },
})
export class NexaTabs {
  readonly variant = input<TabsVariant>();
  readonly size = input<TabsSize>();
  /** Rounding of the corners: "none", "sm", "md", "lg", "full", a number of px, or a size such as "0.4rem". Not for "line". */
  readonly radius = input<TabsRadius | (string & {}) | number>();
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
  readonly baseId = createId("nexa-tabs");

  // forwardRef: NexaTab is declared further down this file. Without it, a dev
  // build (Storybook) reads NexaTab before the class exists and throws.
  private readonly allTabs = contentChildren(
    forwardRef(() => NexaTab),
    { descendants: true },
  );
  /** This component's tabs, in order (nested <nexa-tabs> have their own). */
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
  protected readonly radiusValue = computed(() => getTabsRadius(this.radius()));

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
  selector: "[nexaTabList]",
  host: {
    class: "nexa-tabs__list",
    "[attr.role]": "attrs().role",
    "[attr.aria-orientation]": "attrs()['aria-orientation']",
    "[attr.data-orientation]": "attrs()['data-orientation']",
    "(keydown)": "root.handleKeyDown($event)",
  },
})
export class NexaTabList {
  protected readonly root = inject(NexaTabs);
  protected readonly attrs = computed(() => getTabListAttributes(this.root.resolved()));
}

/**
 * One tab, on a native <button>. Click, Enter or Space selects it.
 *
 *   <button nexaTab value="inbox"><svg nexaTabIcon …></svg>Inbox<span nexaTabBadge [count]="3"></span></button>
 *   <button nexaTab value="home" iconOnly aria-label="Home"><svg nexaTabIcon …></svg></button>
 */
@Directive({
  selector: "button[nexaTab]",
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
export class NexaTab {
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The tab shows only an icon. Give it an aria-label: the icon is hidden from screen readers. */
  readonly iconOnly = input(false, { transform: booleanAttribute });

  /** @internal */
  readonly root = inject(NexaTabs);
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
  selector: "[nexaTabPanel]",
  host: {
    class: "nexa-tabs__panel",
    "[attr.role]": "attrs().role",
    "[id]": "attrs().id",
    "[attr.aria-labelledby]": "attrs()['aria-labelledby']",
    "[attr.tabindex]": "attrs().tabIndex",
    "[hidden]": "attrs().hidden",
    "[attr.data-state]": "attrs()['data-state']",
  },
})
export class NexaTabPanel {
  readonly value = input.required<string>();
  private readonly root = inject(NexaTabs);
  protected readonly attrs = computed(() =>
    getTabPanelAttributes(this.root.selected() === this.value(), getTabIds(this.root.baseId, this.value())),
  );
}

/** Marks a tab's icon (any element, e.g. an <svg> or an icon component). Decorative: hidden from screen readers. */
@Directive({
  selector: "[nexaTabIcon]",
  host: { class: "nexa-tabs__icon", "aria-hidden": "true" },
})
export class NexaTabIcon {}

/**
 * A count or status on a tab. Either project text, `<span nexaTabBadge>New</span>`,
 * or pass a number, `<span nexaTabBadge [count]="128"></span>`, which shows "99+"
 * above `max` and nothing for 0.
 */
@Component({
  selector: "[nexaTabBadge]",
  host: {
    class: "nexa-tabs__badge",
    "[hidden]": "count() !== undefined && text() === null",
  },
  // The leading space keeps the tab's accessible name readable ("Inbox 3", not "Inbox3").
  template: ` {{ text() }}<ng-content />`,
})
export class NexaTabBadge {
  readonly count = input<number | undefined>(undefined);
  readonly max = input(99);
  protected readonly text = computed(() => getTabBadgeText(this.count(), this.max()));
}

/** Everything needed for tabs, for one `imports` entry. */
export const NEXA_TABS = [NexaTabs, NexaTabList, NexaTab, NexaTabPanel, NexaTabIcon, NexaTabBadge] as const;
