import { Directive, input } from "@angular/core";

/**
 * Base of every Angular playground. `args` holds the values of the controls by name. `never` fits every input,
 * so the templates needn't repeat all types; the examples in src/examples do have real types.
 */
@Directive()
export abstract class Play {
  readonly args = input.required<Record<string, never>>();
}
