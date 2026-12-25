import { Component, booleanAttribute, computed, input } from "@angular/core";
import {
  FLAG_VIEW_BOX,
  getFlagClassName,
  getFlagShapes,
  type FlagShapeName,
  type FlagSize,
} from "@nexa-ui/core";

/** The flag of a country, in the size of a line of text: `<nexa-flag country="NL" /> Netherlands`. */
@Component({
  selector: "nexa-flag",
  host: {
    "[class]": "className()",
    "[attr.role]": "label() ? 'img' : null",
    "[attr.aria-label]": "label() ?? null",
    "[attr.aria-hidden]": "label() ? null : true",
  },
  template: `
    @if (src()) {
      <img alt="" [src]="src()" />
    } @else if (shapes(); as list) {
      <svg [attr.viewBox]="viewBox" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        @for (one of list; track $index) {
          <path [attr.d]="one.d" [attr.fill]="one.fill" />
        }
      </svg>
    } @else {
      <span class="nexa-flag__code">{{ country().toUpperCase() }}</span>
    }
  `,
})
export class NexaFlag {
  /** Two letters, such as "NL". "EU" is the European Union. */
  readonly country = input.required<string>();
  /** Read by screen readers. Leave it out when the country is written next to the flag. */
  readonly label = input<string>();
  /** A picture of your own, for a country that isn't in the kit. */
  readonly src = input<string>();
  readonly size = input<FlagSize>();
  readonly shape = input<FlagShapeName>();
  readonly bordered = input(false, { transform: booleanAttribute });

  protected readonly viewBox = FLAG_VIEW_BOX;
  protected readonly shapes = computed(() => getFlagShapes(this.country()));
  protected readonly className = computed(() =>
    getFlagClassName({ size: this.size(), shape: this.shape(), bordered: this.bordered() }),
  );
}
