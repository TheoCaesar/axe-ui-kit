import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from "@angular/core";
import {
  NAVBAR_CLOSE_ICON_PATH,
  NAVBAR_LABELS,
  NAVBAR_MENU_ICON_PATH,
  attachNavbar,
  createId,
  getNavbarClassName,
  getNavbarLinkAttributes,
  getNavbarPartClassName,
  getNavbarToggleAttributes,
  getScrollParent,
  type NavbarBreakpoint,
  type NavbarLabels,
  type NavbarLinkStyle,
  type NavbarOptions,
  type NavbarPosition,
  type NavbarSize,
  type NavbarVariant,
  type NavbarWidth,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/**
 * The bar at the top of a site or app. On a narrow bar the links go behind a button.
 *
 *   <header nexaNavbar position="sticky">
 *     <a nexaNavbarBrand href="/">Acme</a>
 *     <nav nexaNavbarNav aria-label="Main">
 *       <li><a nexaNavbarLink href="/" active>Home</a></li>
 *       <li><a nexaNavbarLink routerLink="/docs" routerLinkActive="nexa-navbar__link--active">Docs</a></li>
 *     </nav>
 *     <div nexaNavbarActions><button nexaButton>Sign in</button></div>
 *   </header>
 */
@Component({
  selector: "header[nexaNavbar]",
  imports: [NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    @if (skipTo(); as target) {
      <a class="nexa-navbar__skip" [attr.href]="target">{{ texts().skip }}</a>
    }
    <div class="nexa-navbar__inner" [id]="contentId">
      <ng-content />
      @if (collapseBelow() !== "never") {
        <button
          type="button"
          class="nexa-navbar__toggle"
          [attr.aria-expanded]="toggleAttrs()['aria-expanded']"
          [attr.aria-controls]="toggleAttrs()['aria-controls']"
          [attr.aria-label]="toggleAttrs()['aria-label']"
          (click)="open.set(!open())"
        >
          <svg nexaPathIcon [d]="open() ? closePath : menuPath" />
        </button>
      }
    </div>
  `,
})
export class NexaNavbar {
  readonly variant = input<NavbarVariant>();
  /** "sticky" stays at the top while scrolling. "fixed" too, but takes no room in the page. */
  readonly position = input<NavbarPosition>();
  readonly size = input<NavbarSize>();
  /** Largest width of the content. */
  readonly maxWidth = input<NavbarWidth>();
  readonly linkStyle = input<NavbarLinkStyle>();
  /** Width of the bar below which the links go behind a button. */
  readonly collapseBelow = input<NavbarBreakpoint>();
  readonly bordered = input(true, { transform: booleanAttribute });
  /** Shadow once the page is scrolled. */
  readonly elevateOnScroll = input(false, { transform: booleanAttribute });
  /** Slide away when scrolling down, come back when scrolling up. */
  readonly hideOnScroll = input(false, { transform: booleanAttribute });
  /** Address of the main content, such as "#main". Adds a "Skip to content" link for the keyboard. */
  readonly skipTo = input<string>();
  /** Texts, for translation. */
  readonly labels = input<Partial<NavbarLabels>>({});
  /** Whether the menu of a narrow bar is open. Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly contentId = createId("nexa-navbar");
  protected readonly menuPath = NAVBAR_MENU_ICON_PATH;
  protected readonly closePath = NAVBAR_CLOSE_ICON_PATH;
  private readonly options = computed<NavbarOptions>(() => ({
    variant: this.variant(),
    position: this.position(),
    size: this.size(),
    maxWidth: this.maxWidth(),
    linkStyle: this.linkStyle(),
    collapseBelow: this.collapseBelow(),
    bordered: this.bordered(),
    elevateOnScroll: this.elevateOnScroll(),
    hideOnScroll: this.hideOnScroll(),
  }));
  protected readonly className = computed(() => getNavbarClassName(this.options(), this.open()));
  protected readonly texts = computed(() => ({ ...NAVBAR_LABELS, ...this.labels() }));
  protected readonly toggleAttrs = computed(() =>
    getNavbarToggleAttributes(this.open(), this.contentId, this.texts()),
  );

  constructor() {
    const bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      // The page itself scrolls through the window.
      const scroller = getScrollParent<HTMLElement>(
        bar,
        (element) => getComputedStyle(element).overflowY,
        (element) => (element.parentElement === doc.body ? null : element.parentElement),
      );
      destroyRef.onDestroy(
        attachNavbar(bar, {
          getOptions: () => this.options(),
          scroller: scroller ?? doc.defaultView!,
          isOpen: () => this.open(),
          onClose: () => this.open.set(false),
        }),
      );
    });
  }
}

/** Logo and name, on a link or any other element. */
@Directive({ selector: "[nexaNavbarBrand]", host: { class: "nexa-navbar__brand" } })
export class NexaNavbarBrand {}

/** The list of links, each in an `<li>`. Give it an `aria-label` when the page has more navigations. */
@Component({
  selector: "nav[nexaNavbarNav]",
  host: { "[class]": "className()" },
  template: `<ul class="nexa-navbar__list" role="list">
    <ng-content />
  </ul>`,
})
export class NexaNavbarNav {
  readonly align = input<"start" | "center" | "end">("start");
  /** Goes behind the button when the bar is narrow. */
  readonly collapse = input(true, { transform: booleanAttribute });
  protected readonly className = computed(() => getNavbarPartClassName("nav", this.collapse(), this.align()));
}

/** One link. On a `<button>` it looks the same, for example to open a menu. */
@Directive({
  selector: "a[nexaNavbarLink], button[nexaNavbarLink]",
  host: {
    "[class]": "attrs().className",
    "[attr.aria-current]": "attrs()['aria-current'] ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.tabindex]": "disabled() ? -1 : null",
    "(click)": "disabled() && $event.preventDefault()",
  },
})
export class NexaNavbarLink {
  /** The current page. */
  readonly active = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly attrs = computed(() =>
    getNavbarLinkAttributes({ active: this.active(), disabled: this.disabled() }),
  );
}

/** Buttons, search or an avatar at the end. */
@Directive({ selector: "[nexaNavbarActions]", host: { "[class]": "className()" } })
export class NexaNavbarActions {
  /** Goes behind the button when the bar is narrow. */
  readonly collapse = input(false, { transform: booleanAttribute });
  protected readonly className = computed(() => getNavbarPartClassName("actions", this.collapse()));
}

/** Everything needed for a navbar, for one `imports` entry. */
export const NEXA_NAVBAR = [
  NexaNavbar,
  NexaNavbarBrand,
  NexaNavbarNav,
  NexaNavbarLink,
  NexaNavbarActions,
] as const;
