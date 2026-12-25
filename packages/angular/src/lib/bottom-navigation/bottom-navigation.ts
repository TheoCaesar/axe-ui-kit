import {
  Component,
  DOCUMENT,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from "@angular/core";
import {
  attachBottomNavigation,
  cx,
  getBottomNavigationClassName,
  getScrollParent,
  type BottomNavigationOptions,
  type NavbarScroller,
} from "@nexa-ui/core";
import { NexaBadgeAnchor } from "../badge/badge";

/**
 * The main places of an app, at the bottom of a phone. Three to five of them, each in an `<li>`.
 *
 *   <nav nexaBottomNavigation aria-label="Main" hideAbove="md" [(value)]="place">
 *     <li><a nexaBottomNavigationItem value="home" routerLink="/"><svg nexaBottomNavigationIcon … />Home</a></li>
 *   </nav>
 */
@Component({
  selector: "nav[nexaBottomNavigation]",
  host: { "[class]": "className()" },
  template: `<ul class="nexa-bottom-nav__items" role="list">
    <ng-content />
  </ul>`,
})
export class NexaBottomNavigation {
  readonly variant = input<BottomNavigationOptions["variant"]>();
  /** "fixed" to the screen, or "absolute", "sticky" or "static" in the element around it. */
  readonly position = input<BottomNavigationOptions["position"]>();
  readonly size = input<BottomNavigationOptions["size"]>();
  readonly showLabels = input<BottomNavigationOptions["showLabels"]>();
  /** What shows where you are, next to the colour. */
  readonly indicator = input<BottomNavigationOptions["indicator"]>();
  /** Loose from the edges, with round corners. */
  readonly floating = input(false, { transform: booleanAttribute });
  /** Slides away when scrolling down, comes back when scrolling up. */
  readonly hideOnScroll = input(false, { transform: booleanAttribute });
  /** Not on screens wider than this. */
  readonly hideAbove = input<BottomNavigationOptions["hideAbove"]>();
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Where you are. Supports `[(value)]`. */
  readonly value = model<string | null>(null);

  protected readonly className = computed(() =>
    getBottomNavigationClassName({
      variant: this.variant(),
      position: this.position(),
      size: this.size(),
      showLabels: this.showLabels(),
      indicator: this.indicator(),
      floating: this.floating(),
      hideAbove: this.hideAbove(),
      bordered: this.bordered(),
    }),
  );

  constructor() {
    const bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      if (!this.hideOnScroll()) return;
      const scroller =
        (this.position() ?? "fixed") === "fixed"
          ? undefined
          : getScrollParent<HTMLElement>(
              bar,
              (element) => getComputedStyle(element).overflowY,
              (element) => (element.parentElement === doc.body ? null : element.parentElement),
            );
      const stop = attachBottomNavigation(
        bar,
        (scroller ?? doc.defaultView!) as unknown as NavbarScroller,
        () => true,
      );
      onCleanup(() => {
        stop();
        bar.removeAttribute("data-hidden");
      });
    });
  }
}

/** The icon of an item: `<svg nexaBottomNavigationIcon …>`. */
@Directive({ selector: "[nexaBottomNavigationIcon]" })
export class NexaBottomNavigationIcon {}

/** One place, on a link or a button. Its content is the text below the icon. */
@Component({
  selector: "a[nexaBottomNavigationItem], button[nexaBottomNavigationItem]",
  imports: [NexaBadgeAnchor],
  host: {
    "[class]": "className()",
    "[attr.type]": "isLink ? null : 'button'",
    "[attr.aria-current]": "bar.value() === value() ? 'page' : null",
    "[attr.aria-disabled]": "disabled() || null",
    "[attr.tabindex]": "disabled() ? -1 : null",
    "(click)": "onClick($event)",
  },
  template: `
    <span class="nexa-bottom-nav__icon">
      <nexa-badge-anchor
        color="danger"
        [dot]="badge() === true"
        [content]="badge() === true ? null : $any(badge())"
        [invisible]="badge() === null"
        [label]="badgeLabel()"
      >
        <ng-content select="[nexaBottomNavigationIcon]" />
      </nexa-badge-anchor>
    </span>
    <span class="nexa-bottom-nav__label"><ng-content /></span>
  `,
})
export class NexaBottomNavigationItem {
  readonly value = input.required<string>();
  /** A number or short text on the icon. True for only a dot. */
  readonly badge = input<number | string | true | null>(null);
  /** Says what the badge means, such as "3 new messages". */
  readonly badgeLabel = input<string>();
  /** Larger and higher, for the one thing people do most. */
  readonly raised = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly bar = inject(NexaBottomNavigation);
  protected readonly isLink = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === "A";
  protected readonly className = computed(() =>
    cx("nexa-bottom-nav__item", this.raised() && "nexa-bottom-nav__item--raised"),
  );

  protected onClick(event: Event): void {
    if (this.disabled()) event.preventDefault();
    else this.bar.value.set(this.value());
  }
}

/** Everything needed for a bottom navigation, for one `imports` entry. */
export const NEXA_BOTTOM_NAVIGATION = [
  NexaBottomNavigation,
  NexaBottomNavigationItem,
  NexaBottomNavigationIcon,
] as const;
