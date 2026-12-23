import { Component, input } from "@angular/core";

/**
 * Draws one of the core's icon paths (24×24 grid, 2px stroke). Decorative.
 * Only used inside the kit: `<svg nexaPathIcon [d]="path" />`.
 */
@Component({
  selector: "svg[nexaPathIcon]",
  host: {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  },
  template: `<svg:path [attr.d]="d()" />`,
})
export class NexaPathIcon {
  readonly d = input.required<string>();
}
