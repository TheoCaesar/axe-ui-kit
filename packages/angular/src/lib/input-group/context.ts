import { InjectionToken, type Signal } from "@angular/core";
import type { InputGroupOptions } from "@nexa-ui/core";

/** What a field can know about the group around it. */
export interface InputGroupContext {
  readonly options: Signal<InputGroupOptions>;
  /** For the field that the label belongs to. */
  readonly inputId: string;
  readonly labelId: Signal<string | null>;
  readonly describedBy: Signal<string | null>;
}
/** In a file of its own, so that the fields and the group don't need each other. */
export const INPUT_GROUP = new InjectionToken<InputGroupContext | null>("nexa-input-group");
