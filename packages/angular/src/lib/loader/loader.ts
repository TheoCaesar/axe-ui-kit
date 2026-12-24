import { Component, booleanAttribute, computed, input } from "@angular/core";
import {
  LOADER_LABEL,
  LOADER_SHAPES,
  getLoaderAttributes,
  getLoaderClassName,
  type LoaderColor,
  type LoaderSize,
  type LoaderVariant,
} from "@nexa-ui/core";

/** Dots, a pulse or bars that move while something loads: `<nexa-loader label="Sending" showLabel />`. */
@Component({
  selector: "nexa-loader",
  host: {
    "[class]": "className()",
    "[attr.role]": "label() ? attrs().role : null",
    "[attr.aria-hidden]": "attrs()['aria-hidden'] ?? null",
  },
  template: `
    <span class="nexa-loader__shapes" aria-hidden="true">
      @for (shape of shapes(); track $index) {
        <span></span>
      }
    </span>
    @if (label()) {
      <span [class]="showLabel() ? 'nexa-loader__label' : 'nexa-visually-hidden'">{{ label() }}</span>
    }
  `,
})
export class NexaLoader {
  readonly variant = input<LoaderVariant>("dots");
  readonly size = input<LoaderSize>();
  /** "current" takes the colour of the text around it, for in a button. */
  readonly color = input<LoaderColor>();
  /** What is going on. An empty text makes it decoration, for next to a text that says it already. */
  readonly label = input(LOADER_LABEL);
  /** Shows the label too, not only to screen readers. */
  readonly showLabel = input(false, { transform: booleanAttribute });

  protected readonly shapes = computed(() => Array.from({ length: LOADER_SHAPES[this.variant()] }));
  protected readonly attrs = computed<{ role?: "status"; "aria-hidden"?: "true" }>(() =>
    getLoaderAttributes(this.label()),
  );
  protected readonly className = computed(() =>
    getLoaderClassName({ variant: this.variant(), size: this.size(), color: this.color() }),
  );
}
