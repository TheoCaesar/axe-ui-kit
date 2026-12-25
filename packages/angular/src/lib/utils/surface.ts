import { Directive, booleanAttribute, input } from "@angular/core";
import type { SurfaceVariant } from "@nexa-ui/core";

/** The box around a component. Only used inside the kit. */
@Directive()
export abstract class NexaSurface {
  /** "filled": a soft colour. "elevated": white with a shadow. "plain": only the content. */
  readonly variant = input<SurfaceVariant>();
  /** A thin line around it. */
  readonly bordered = input(false, { transform: booleanAttribute });
}
