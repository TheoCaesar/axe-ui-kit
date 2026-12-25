import {
  Component,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  output,
} from "@angular/core";
import { cleanAccountNumber, getMaskedNumber, type MaskedNumberLabels } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaCopyButton } from "../copy-button/copy-button";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * A number with dots, except for the end. People can show it and copy it.
 *
 *   <nexa-masked-number value="NL91ABNA0417164300" copyable />
 */
@Component({
  selector: "nexa-masked-number",
  imports: [NexaButton, NexaCopyButton, NexaPathIcon],
  host: { "[class]": "view().className" },
  template: `
    <span class="nexa-masked-number__text" aria-hidden="true">{{ view().text }}</span>
    <span class="nexa-visually-hidden">{{ view().spoken }}</span>
    @if (!hideToggle()) {
      <button
        nexaButton
        type="button"
        size="sm"
        variant="ghost"
        iconOnly
        [attr.aria-label]="view().toggleLabel"
        (click)="revealed.set(!revealed())"
      >
        <svg nexaPathIcon [d]="view().iconPath" />
      </button>
    }
    @if (copyable()) {
      <button
        nexaCopyButton
        size="sm"
        variant="ghost"
        iconOnly
        [copyValue]="clean()"
        [labels]="copyLabels()"
        (copied)="copied.emit($event)"
      ></button>
    }
  `,
})
export class NexaMaskedNumber {
  /** The number of an account or card, with or without spaces. */
  readonly value = input.required<string>();
  /** How many stay visible at the end. */
  readonly visibleEnd = input(undefined, { transform: optionalNumber });
  readonly visibleStart = input(undefined, { transform: optionalNumber });
  /** A space after this many. */
  readonly groupSize = input(undefined, { transform: optionalNumber });
  /** Is the whole number shown? Supports `[(revealed)]`. */
  readonly revealed = model(false);
  /** Hides it again after this many ms. */
  readonly hideAfter = input(undefined, { transform: optionalNumber });
  /** No button to show it. */
  readonly hideToggle = input(false, { transform: booleanAttribute });
  /** A button that copies the whole number. */
  readonly copyable = input(false, { transform: booleanAttribute });
  readonly copied = output<string>();
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<MaskedNumberLabels>>();

  protected readonly clean = computed(() => cleanAccountNumber(this.value()));
  protected readonly view = computed(() =>
    getMaskedNumber(
      this.value(),
      this.revealed(),
      {
        visibleEnd: this.visibleEnd(),
        visibleStart: this.visibleStart(),
        groupSize: this.groupSize(),
        bordered: this.bordered(),
      },
      this.labels(),
    ),
  );
  protected readonly copyLabels = computed(() => {
    const { copy, copied } = this.view().labels;
    return { copy, copied };
  });

  constructor() {
    afterRenderEffect((onCleanup) => {
      const ms = this.hideAfter();
      if (!this.revealed() || !ms) return;
      const timer = setTimeout(() => this.revealed.set(false), ms);
      onCleanup(() => clearTimeout(timer));
    });
  }
}
