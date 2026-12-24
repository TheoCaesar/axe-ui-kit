import { Component, DOCUMENT, computed, inject, input } from "@angular/core";
import {
  BACK_ICON_PATH,
  BACK_LABEL,
  CLOSE_ICON_PATH,
  CLOSE_LABEL,
  MORE_ICON_PATHS,
  MORE_LABEL,
  goBack,
  type MoreButtonOrientation,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaPathIcon } from "../utils/icon";

/**
 * An arrow and "Back". A button goes one page back; a link goes where you say.
 *
 *   <button nexaBackButton fallbackHref="/"></button>
 *   <a nexaBackButton routerLink="/orders">All orders</a>
 */
@Component({
  selector: "button[nexaBackButton], a[nexaBackButton]",
  imports: [NexaPathIcon],
  host: {
    class: "nexa-back-button",
    "[attr.aria-label]": "iconOnly() ? label() : null",
    "(click)": "onPress($event)",
  },
  template: `<svg nexaPathIcon [d]="iconPath" />
    @if (!iconOnly()) {
      <ng-content>{{ label() }}</ng-content>
    }`,
})
export class NexaBackButton extends NexaButton {
  /** The text, or with `iconOnly` the name for screen readers. */
  readonly label = input(BACK_LABEL);
  /** Where to go for somebody who has no page to go back to. */
  readonly fallbackHref = input<string>();
  protected override readonly defaults = { variant: "secondary" } as const;
  protected readonly iconPath = BACK_ICON_PATH;
  private readonly window = inject(DOCUMENT).defaultView;

  protected onPress(event: Event): void {
    if (this.isLink || event.defaultPrevented || !this.window) return;
    goBack(this.window, this.fallbackHref());
  }
}

/** A button with a cross: `<button nexaCloseButton label="Close the filters" (click)="close()"></button>`. */
@Component({
  selector: "button[nexaCloseButton]",
  imports: [NexaPathIcon],
  host: { class: "nexa-close-button", "[attr.aria-label]": "label()" },
  template: `<svg nexaPathIcon [d]="iconPath" />`,
})
export class NexaCloseButton extends NexaButton {
  /** What it closes, for screen readers. */
  readonly label = input(CLOSE_LABEL);
  protected override readonly defaults = { variant: "secondary", iconOnly: true } as const;
  protected readonly iconPath = CLOSE_ICON_PATH;
}

/**
 * Three dots that open a menu.
 *
 *   <button nexaMoreButton label="Actions for Anna" [nexaMenuTrigger]="actions"></button>
 *   <nexa-menu #actions placement="bottom-end">…</nexa-menu>
 */
@Component({
  selector: "button[nexaMoreButton]",
  imports: [NexaPathIcon],
  host: { class: "nexa-more-button", "[attr.aria-label]": "label()" },
  template: `<svg nexaPathIcon [d]="iconPath()" />`,
})
export class NexaMoreButton extends NexaButton {
  /** For screen readers. Say of what: "Actions for Anna". */
  readonly label = input(MORE_LABEL);
  /** Which way the three dots go. */
  readonly orientation = input<MoreButtonOrientation>("horizontal");
  protected override readonly defaults = { variant: "secondary", iconOnly: true } as const;
  protected readonly iconPath = computed(() => MORE_ICON_PATHS[this.orientation()]);
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_UTILITY_BUTTONS = [NexaBackButton, NexaCloseButton, NexaMoreButton] as const;
