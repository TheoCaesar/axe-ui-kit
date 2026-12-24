import {
  Component,
  DOCUMENT,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core";
import { SKIP_LINK_LABEL, focusJumpTarget, getVisuallyHiddenClassName } from "@nexa-ui/core";

/**
 * Jumps past the menu. Put it first in the page; it shows up when somebody
 * reaches it with the Tab key.
 *
 *   <a nexaSkipLink href="#main"></a>  …  <main id="main">
 */
@Component({
  selector: "a[nexaSkipLink]",
  host: { class: "nexa-skip-link", "(click)": "onClick($event)" },
  template: `<ng-content>{{ defaultLabel }}</ng-content>`,
})
export class NexaSkipLink {
  protected readonly defaultLabel = SKIP_LINK_LABEL;
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);

  protected onClick(event: Event): void {
    if (event.defaultPrevented) return;
    // Without this, "#main" would go to the start page of an app with a <base href>.
    if (focusJumpTarget(this.document, this.element.getAttribute("href"))) event.preventDefault();
  }
}

/** Text for screen readers only: `<span nexaVisuallyHidden>3 new messages</span>`. */
@Directive({ selector: "[nexaVisuallyHidden]", host: { "[class]": "className()" } })
export class NexaVisuallyHidden {
  /** Shows it while it, or something in it, has the focus. */
  readonly focusable = input(false, { transform: booleanAttribute });
  protected readonly className = computed(() => getVisuallyHiddenClassName(this.focusable()));
}
