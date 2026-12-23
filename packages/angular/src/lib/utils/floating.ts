import { Directive, booleanAttribute, computed, input, numberAttribute } from "@angular/core";
import type { FloatingOptions, FloatingPlacement } from "@nexa-ui/core";

/** The positioning inputs shared by popovers and menus. */
@Directive()
export abstract class NexaFloatingInputs {
  /** Preferred side and alignment; flips when there is no room. */
  readonly placement = input<FloatingPlacement>();
  /** Gap to the trigger, in px. */
  readonly offset = input(undefined, { transform: optionalNumber });
  /** Shift along the trigger's edge, in px. */
  readonly crossOffset = input(undefined, { transform: optionalNumber });
  readonly flip = input(true, { transform: booleanAttribute });
  readonly shift = input(true, { transform: booleanAttribute });
  /** Smallest distance to the edge of the screen, in px. */
  readonly collisionPadding = input(undefined, { transform: optionalNumber });
  readonly strategy = input<"absolute" | "fixed">();

  protected readonly floatingOptions = computed<FloatingOptions>(() => ({
    placement: this.placement(),
    offset: this.offset(),
    crossOffset: this.crossOffset(),
    flip: this.flip(),
    shift: this.shift(),
    collisionPadding: this.collisionPadding(),
    strategy: this.strategy(),
  }));
}

/** `offset="4"` is a string in a template; undefined keeps the default. */
export function optionalNumber(value: number | string | undefined): number | undefined {
  return value === undefined ? undefined : numberAttribute(value);
}
