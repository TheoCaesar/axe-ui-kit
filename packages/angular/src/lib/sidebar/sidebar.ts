import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  type Signal,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  SIDEBAR_CHEVRON_ICON_PATH,
  SIDEBAR_LABELS,
  SIDEBAR_NARROW_BELOW,
  SIDEBAR_SHORTCUT,
  SIDEBAR_TRIGGER_ICON_PATH,
  attachSidebarTips,
  createId,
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
  type SidebarCollapseMode,
  type SidebarLabels,
  type SidebarOptions,
  type SidebarSide,
  type SidebarSize,
  type SidebarState,
  type SidebarVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/**
 * Holds a sidebar and the content next to it.
 *
 *   <nexa-sidebar-layout>
 *     <nexa-sidebar>
 *       <div nexaSidebarHeader>Acme</div>
 *       <nav nexaSidebarContent aria-label="Main">
 *         <nexa-sidebar-group label="Shop">
 *           <li><a nexaSidebarItem href="/" active><svg nexaSidebarIcon …/>Home</a></li>
 *           <nexa-sidebar-submenu label="Products">
 *             <svg nexaSidebarIcon …/>
 *             <li><a nexaSidebarItem routerLink="/products">All products</a></li>
 *           </nexa-sidebar-submenu>
 *         </nexa-sidebar-group>
 *       </nav>
 *     </nexa-sidebar>
 *     <main nexaSidebarMain><button nexaSidebarTrigger></button> …</main>
 *   </nexa-sidebar-layout>
 */
@Directive({
  selector: "nexa-sidebar-layout",
  exportAs: "nexaSidebarLayout",
  host: { class: "nexa-sidebar-layout", "(document:keydown)": "onKeyDown($event)" },
})
export class NexaSidebarLayout {
  /** Collapsed, when there is room for it. Supports `[(collapsed)]`. */
  readonly collapsed = model(false);
  /** Open over the content, on a narrow layout. Supports `[(open)]`. */
  readonly open = model(false);
  /** A layout narrower than this, in px, shows the sidebar over the content. */
  readonly narrowBelow = input(SIDEBAR_NARROW_BELOW, { transform: numberAttribute });
  /** Keys that open and close the sidebar. `null` for none. */
  readonly shortcut = input<string | null>(SIDEBAR_SHORTCUT);

  /** The layout is narrow at the moment. */
  readonly narrow = signal(false);
  /** @internal */
  readonly panelId = createId("nexa-sidebar");
  /** @internal The options of the sidebar in this layout. */
  readonly options = signal<Signal<SidebarOptions> | null>(null);
  /** @internal */
  readonly state = computed<SidebarState>(() => ({
    narrow: this.narrow(),
    collapsed: this.collapsed(),
    open: this.open(),
  }));
  /** It is a strip of icons at the moment. */
  readonly rail = computed(() => isSidebarRail(this.state(), this.options()?.()));
  /** @internal */
  readonly shown = computed(() => isSidebarShown(this.state(), this.options()?.()) && !this.rail());

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(
        watchNarrow(
          element,
          () => this.narrowBelow(),
          (narrow) => this.narrow.set(narrow),
        ),
      ),
    );
  }

  toggle(): void {
    const next = getSidebarToggle(this.state());
    if (next.type === "open") this.open.set(next.value);
    else this.collapsed.set(next.value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const keys = this.shortcut();
    // In a text editor these keys usually mean bold.
    if ((event.target as HTMLElement).isContentEditable) return;
    if (!keys || event.defaultPrevented || !matchesShortcut(event, keys)) return;
    event.preventDefault();
    this.toggle();
  }
}

/** The sidebar itself. */
@Component({
  selector: "nexa-sidebar",
  host: { "[class]": "className()", "(click)": "onLayerClick($event)" },
  template: `
    <div
      #panel
      class="nexa-sidebar"
      [id]="attrs().id"
      [attr.role]="attrs().role ?? null"
      [attr.aria-modal]="attrs()['aria-modal'] ?? null"
      [attr.aria-label]="attrs()['aria-label'] ?? null"
      [attr.tabindex]="attrs().tabIndex ?? null"
    >
      <ng-content />
    </div>
  `,
})
export class NexaSidebar {
  readonly side = input<SidebarSide>();
  readonly variant = input<SidebarVariant>();
  /** What is left when collapsed: "icons", nothing ("hidden"), or it can't collapse ("none"). */
  readonly collapsible = input<SidebarCollapseMode>();
  readonly size = input<SidebarSize>();
  /** Name of the sidebar while it is open over the content. */
  readonly label = input("Sidebar");

  private readonly layout = inject(NexaSidebarLayout);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>("panel");
  private readonly options = computed<SidebarOptions>(() => ({
    side: this.side(),
    variant: this.variant(),
    collapsible: this.collapsible(),
    size: this.size(),
  }));
  private readonly over = computed(() => this.layout.narrow() && this.layout.open());
  protected readonly className = computed(() =>
    getSidebarLayerClassName(this.options(), this.layout.state()),
  );
  protected readonly attrs = computed(() =>
    getSidebarAttributes(this.layout.panelId, this.layout.state(), this.label()),
  );

  constructor() {
    this.layout.options.set(this.options);
    const doc = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      const panel = this.panel().nativeElement;
      onCleanup(attachSidebarTips(panel, () => untracked(this.layout.rail)));
    });
    afterRenderEffect((onCleanup) => {
      if (!this.over()) return;
      const panel = this.panel().nativeElement;
      untracked(() =>
        onCleanup(
          openSidebarLayer(doc, panel, {
            id: this.layout.panelId,
            onClose: () => this.layout.open.set(false),
          }),
        ),
      );
    });
  }

  protected onLayerClick(event: MouseEvent): void {
    if (!this.over()) return;
    // The dimmed part next to it, or a link: after that the content is what you want to see.
    const target = event.target as Element;
    if (target === this.host || target.closest("a[href]")) this.layout.open.set(false);
  }
}

/** What stays at the top: a logo, a search field. */
@Directive({ selector: "[nexaSidebarHeader]", host: { class: "nexa-sidebar__header" } })
export class NexaSidebarHeader {}

/** What stays at the bottom: the user, settings. */
@Directive({ selector: "[nexaSidebarFooter]", host: { class: "nexa-sidebar__footer" } })
export class NexaSidebarFooter {}

/** The navigation; scrolls when it is long. Give it an `aria-label` when the page has more navigations. */
@Directive({ selector: "nav[nexaSidebarContent]", host: { class: "nexa-sidebar__content" } })
export class NexaSidebarContent {}

/** The icon of a row. It is all that is left in a strip of icons. */
@Directive({ selector: "[nexaSidebarIcon]" })
export class NexaSidebarIcon {}

/** After the text of a row, for more than the `badge` text: a `nexa-badge`. */
@Directive({ selector: "[nexaSidebarBadge]" })
export class NexaSidebarBadge {}

/** Rows that belong together, each in an `<li>`. */
@Component({
  selector: "nexa-sidebar-group",
  imports: [NexaPathIcon],
  host: { class: "nexa-sidebar__group" },
  template: `
    @if (label()) {
      @if (collapsible()) {
        <button
          type="button"
          class="nexa-sidebar__group-label"
          [attr.aria-expanded]="shown()"
          [attr.aria-controls]="id + '-list'"
          (click)="open.set(!open())"
        >
          <span class="nexa-sidebar__group-text" [id]="id + '-label'">{{ label() }}</span>
          <span class="nexa-sidebar__chevron"><svg nexaPathIcon [d]="chevronPath" /></span>
        </button>
      } @else {
        <div class="nexa-sidebar__group-label">
          <span class="nexa-sidebar__group-text" [id]="id + '-label'">{{ label() }}</span>
        </div>
      }
    }
    <ul
      class="nexa-sidebar__list"
      role="list"
      [id]="id + '-list'"
      [attr.aria-labelledby]="label() ? id + '-label' : null"
      [hidden]="!shown()"
    >
      <ng-content />
    </ul>
  `,
})
export class NexaSidebarGroup {
  /** Heading above the rows. */
  readonly label = input<string>();
  /** The heading opens and closes the rows. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** Supports `[(open)]`. */
  readonly open = model(true);

  private readonly layout = inject(NexaSidebarLayout);
  protected readonly id = createId("nexa-sidebar-group");
  protected readonly chevronPath = SIDEBAR_CHEVRON_ICON_PATH;
  // In a strip of icons there is no heading to open it with.
  protected readonly shown = computed(() => !this.collapsible() || this.open() || this.layout.rail());
}

/** One row, on a link or a button inside an `<li>`. */
@Component({
  selector: "a[nexaSidebarItem], button[nexaSidebarItem]",
  host: {
    "[class]": "attrs().className",
    "[attr.aria-current]": "attrs()['aria-current'] ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.tabindex]": "disabled() ? -1 : null",
    "(click)": "disabled() && $event.preventDefault()",
  },
  template: `
    <span class="nexa-sidebar__icon"><ng-content select="[nexaSidebarIcon]" /></span>
    <span class="nexa-sidebar__label"><ng-content /></span>
    <span class="nexa-sidebar__badge"><ng-content select="[nexaSidebarBadge]" />{{ badge() }}</span>
  `,
})
export class NexaSidebarItem {
  /** Text after the row, such as a number. */
  readonly badge = input<string | number>("");
  /** The current page. */
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly attrs = computed(() =>
    getSidebarButtonAttributes({ active: this.active(), disabled: this.disabled() }),
  );
}

/**
 * A row that opens more rows below it.
 *
 *   <nexa-sidebar-submenu label="Products">
 *     <svg nexaSidebarIcon …/>
 *     <li><a nexaSidebarItem href="/products">All products</a></li>
 *   </nexa-sidebar-submenu>
 *
 * Not an `<li>` of your own: HTML ends an `<li>` as soon as the next one starts, so the rows would fall out of it.
 */
@Component({
  selector: "nexa-sidebar-submenu",
  imports: [NexaPathIcon],
  host: { role: "listitem", class: "nexa-sidebar__submenu" },
  template: `
    <button
      type="button"
      class="nexa-sidebar__button"
      [attr.aria-expanded]="open() && !layout.rail()"
      [attr.aria-controls]="id"
      (click)="toggle()"
    >
      <span class="nexa-sidebar__icon"><ng-content select="[nexaSidebarIcon]" /></span>
      <span class="nexa-sidebar__label">{{ label() }}</span>
      <span class="nexa-sidebar__badge"><ng-content select="[nexaSidebarBadge]" />{{ badge() }}</span>
      <span class="nexa-sidebar__chevron"><svg nexaPathIcon [d]="chevronPath" /></span>
    </button>
    <ul class="nexa-sidebar__sub" role="list" [id]="id" [hidden]="!open()">
      <ng-content />
    </ul>
  `,
})
export class NexaSidebarSubmenu {
  readonly label = input.required<string>();
  readonly badge = input<string | number>("");
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly layout = inject(NexaSidebarLayout);
  protected readonly id = createId("nexa-sidebar-sub");
  protected readonly chevronPath = SIDEBAR_CHEVRON_ICON_PATH;

  protected toggle(): void {
    if (this.layout.rail()) {
      // No room for the rows: make it.
      this.layout.collapsed.set(false);
      this.open.set(true);
    } else this.open.set(!this.open());
  }
}

/** The content next to the sidebar. */
@Directive({ selector: "[nexaSidebarMain]", host: { class: "nexa-sidebar-main" } })
export class NexaSidebarMain {}

/** Opens and closes the sidebar. Can stand anywhere in the layout: `<button nexaSidebarTrigger></button>`. */
@Component({
  selector: "button[nexaSidebarTrigger]",
  imports: [NexaPathIcon],
  host: {
    type: "button",
    class: "nexa-sidebar-trigger",
    "[attr.aria-controls]": "attrs()['aria-controls']",
    "[attr.aria-expanded]": "attrs()['aria-expanded']",
    "[attr.aria-label]": "attrs()['aria-label']",
    "(click)": "layout.toggle()",
  },
  template: `<ng-content><svg nexaPathIcon [d]="iconPath" /></ng-content>`,
})
export class NexaSidebarTrigger {
  /** Texts, for translation. */
  readonly labels = input<Partial<SidebarLabels>>({});
  protected readonly layout = inject(NexaSidebarLayout);
  protected readonly iconPath = SIDEBAR_TRIGGER_ICON_PATH;
  protected readonly attrs = computed(() =>
    getSidebarTriggerAttributes(this.layout.panelId, this.layout.shown(), {
      ...SIDEBAR_LABELS,
      ...this.labels(),
    }),
  );
}

/** Everything needed for a sidebar, for one `imports` entry. */
export const NEXA_SIDEBAR = [
  NexaSidebarLayout,
  NexaSidebar,
  NexaSidebarHeader,
  NexaSidebarFooter,
  NexaSidebarContent,
  NexaSidebarIcon,
  NexaSidebarBadge,
  NexaSidebarGroup,
  NexaSidebarItem,
  NexaSidebarSubmenu,
  NexaSidebarMain,
  NexaSidebarTrigger,
] as const;
