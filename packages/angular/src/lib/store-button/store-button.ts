import { Component, computed, input } from "@angular/core";
import {
  STORE_BUTTON_VIEWS,
  getLinkAttributes,
  getStoreButtonClassName,
  type StoreButtonSize,
  type StoreButtonStore,
  type StoreButtonVariant,
} from "@nexa-ui/core";

/** "Download on the App Store" and the like: `<a nexaStoreButton store="app-store" href="…"></a>`. */
@Component({
  selector: "a[nexaStoreButton]",
  host: {
    "[class]": "className()",
    "[attr.target]": "attrs().target ?? null",
    "[attr.rel]": "attrs().rel ?? null",
  },
  template: `
    <svg class="nexa-store-button__logo" viewBox="0 0 24 24" aria-hidden="true">
      <path [attr.d]="view().icon" />
    </svg>
    <span class="nexa-store-button__text">
      <span class="nexa-store-button__overline">{{ overline() ?? view().overline }}</span
      >{{ " " }}<span class="nexa-store-button__name">{{ view().name }}</span>
    </span>
  `,
})
export class NexaStoreButton {
  readonly store = input.required<StoreButtonStore>();
  /** "filled" is black, and white in the dark theme. */
  readonly variant = input<StoreButtonVariant>();
  readonly size = input<StoreButtonSize>();
  /** The small text above the name, for another language. */
  readonly overline = input<string>();
  readonly target = input("_blank");
  readonly rel = input<string>();

  protected readonly view = computed(() => STORE_BUTTON_VIEWS[this.store()]);
  protected readonly attrs = computed(() => getLinkAttributes({ target: this.target(), rel: this.rel() }));
  protected readonly className = computed(() =>
    getStoreButtonClassName({ variant: this.variant(), size: this.size() }),
  );
}
