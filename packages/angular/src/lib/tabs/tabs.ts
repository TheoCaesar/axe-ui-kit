import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
} from "@angular/core";
import {
  createId,
  getFocusableTabValue,
  getNextTabIndex,
  getTabAttributes,
  getTabClassName,
  getTabIds,
  getTabListAttributes,
  getTabPanelAttributes,
  getTabsClassName,
  getTabsKeyAction,
  resolveTabsOptions,
  type TabsActivationMode,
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
  readonly loop = input(true, { transform: booleanAttribute });
  readonly dir = input<TextDirection>();

  /** The selected tab's value. Supports `[(value)]`. */
  readonly value = model<string | undefined>(undefined);

  /** @internal */
  readonly baseId = createId("axe-tabs");

  private readonly allTabs = contentChildren(AxeTab, { descendants: true });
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

/** One tab, on a native <button>. Click, Enter or Space selects it. */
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

  /** @internal */
  readonly root = inject(AxeTabs);
  /** @internal */
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  private readonly state = computed(() => ({
    selected: this.root.selected() === this.value(),
    disabled: this.disabled(),
    focusable: this.root.focusable() === this.value(),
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

/** Everything needed for tabs, for one `imports` entry. */
export const AXE_TABS = [AxeTabs, AxeTabList, AxeTab, AxeTabPanel] as const;
