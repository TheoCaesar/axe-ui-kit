import { Component, DestroyRef, ElementRef, booleanAttribute, computed, inject, input } from "@angular/core";
import {
  LINK_EXTERNAL_ICON_PATH,
  LINK_EXTERNAL_LABEL,
  getLinkAttributes,
  getLinkClassName,
  type LinkColor,
  type LinkUnderline,
} from "@nexa-ui/core";

/**
 * Text that goes to another page.
 *
 *   <a nexaLink href="/prices">Prices</a>
 *   <a nexaLink routerLink="/prices" underline="hover">Prices</a>
 *   <a nexaLink href="https://angular.dev" external>Angular</a>
 *
 * A link that has to look like a button is `<a nexaButton>`.
 */
@Component({
  selector: "a[nexaLink]",
  template: `<ng-content />
    @if (external()) {
      <svg
        class="nexa-link__external"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path [attr.d]="iconPath" />
      </svg>
      <span class="nexa-visually-hidden">{{ externalLabel() }}</span>
    }`,
  host: {
    "[class]": "className()",
    "[attr.target]": "attrs().target ?? null",
    "[attr.rel]": "attrs().rel ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.tabindex]": "disabled() ? -1 : null",
  },
})
export class NexaLink {
  /** "inherit" takes the colour of the text around it. */
  readonly color = input<LinkColor>();
  /** In a sentence, keep "always": colour alone doesn't tell everybody that it is a link. */
  readonly underline = input<LinkUnderline>();
  /** Opens a new tab, shows an arrow, and tells screen readers so. */
  readonly external = input(false, { transform: booleanAttribute });
  /** Said by screen readers after a link that opens a new tab. */
  readonly externalLabel = input(LINK_EXTERNAL_LABEL);
  /** Looks faded and goes nowhere. */
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly target = input<string>();
  readonly rel = input<string>();

  protected readonly iconPath = LINK_EXTERNAL_ICON_PATH;
  protected readonly className = computed(() =>
    getLinkClassName({ color: this.color(), underline: this.underline(), disabled: this.disabled() }),
  );
  protected readonly attrs = computed(() =>
    getLinkAttributes(
      { target: this.target(), rel: this.rel() },
      { external: this.external(), disabled: this.disabled() },
    ),
  );

  constructor() {
    // Runs before the router and your own (click), and stops them while the link is off.
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const swallow = (event: Event) => {
      if (!this.disabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    element.addEventListener("click", swallow, { capture: true });
    inject(DestroyRef).onDestroy(() => element.removeEventListener("click", swallow, { capture: true }));
  }
}
