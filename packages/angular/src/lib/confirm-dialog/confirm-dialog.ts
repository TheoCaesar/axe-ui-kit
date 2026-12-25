import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import {
  CONFIRM_DIALOG_ICON_PATH,
  CONFIRM_DIALOG_LABELS,
  createId,
  matchesPhrase,
  runConfirm,
  type ConfirmDialogColor,
  type ConfirmDialogLabels,
  type ConfirmResult,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaPathIcon } from "../utils/icon";

/** Your own picture above the title: `<svg nexaConfirmDialogIcon …>`. */
@Directive({ selector: "[nexaConfirmDialogIcon]" })
export class NexaConfirmDialogIcon {}

/**
 * "Are you sure?", with a word to type for what can't be undone. Its content goes above the field.
 *
 *   <button nexaButton color="danger" [nexaConfirmDialogTrigger]="remove">Delete project</button>
 *   <nexa-confirm-dialog #remove confirmTitle="Delete this project?" phrase="acme-website" [action]="deleteProject" />
 */
@Component({
  selector: "nexa-confirm-dialog",
  imports: [NexaButton, NexaPathIcon, ...NEXA_DIALOG],
  template: `
    <nexa-dialog
      size="sm"
      dialogRole="alertdialog"
      [closeOnBackdropClick]="false"
      [closeOnEscape]="!busy()"
      [showCloseButton]="false"
      [open]="open()"
      (openChange)="!$event && cancel()"
      (closed)="reset()"
    >
      @if (!hideIcon()) {
        <span [class]="'nexa-confirm__icon nexa-confirm__icon--' + color()" aria-hidden="true">
          @if (ownIcon()) {
            <ng-content select="[nexaConfirmDialogIcon]" />
          } @else {
            <svg nexaPathIcon [d]="iconPath" />
          }
        </span>
      }
      <h2 nexaDialogTitle>{{ confirmTitle() ?? texts().title }}</h2>
      @if (description()) {
        <p nexaDialogDescription>{{ description() }}</p>
      }
      <div nexaDialogBody>
        <form class="nexa-confirm" [id]="id" (submit)="submit($event)">
          @if (consequences().length) {
            <ul class="nexa-confirm__consequences">
              @for (one of consequences(); track $index) {
                <li>{{ one }}</li>
              }
            </ul>
          }
          <ng-content />
          @if (phrase()) {
            <div class="nexa-input nexa-input--outline nexa-input--md nexa-input--full-width">
              <label class="nexa-input__label" [attr.for]="id + '-input'">
                {{ texts().typeBefore }} <strong class="nexa-confirm__phrase">{{ phrase() }}</strong>
                {{ texts().typeAfter }}
              </label>
              <div class="nexa-input__control">
                <input
                  type="text"
                  class="nexa-input__native"
                  data-autofocus
                  autocomplete="off"
                  autocapitalize="none"
                  spellcheck="false"
                  [id]="id + '-input'"
                  [readOnly]="busy()"
                  [value]="typed()"
                  (input)="typed.set($any($event.target).value)"
                />
              </div>
            </div>
          }
          @if (error()) {
            <p class="nexa-confirm__error" role="alert">{{ error() }}</p>
          }
        </form>
      </div>
      <div nexaDialogFooter>
        <button
          nexaButton
          type="button"
          variant="secondary"
          [disabled]="busy()"
          [attr.data-autofocus]="phrase() ? null : ''"
          (click)="cancel()"
        >
          {{ texts().cancel }}
        </button>
        <button
          nexaButton
          type="submit"
          [attr.form]="id"
          [color]="color()"
          [disabled]="!right()"
          [loading]="busy()"
        >
          {{ busy() ? texts().busy : texts().confirm }}
        </button>
      </div>
    </nexa-dialog>
  `,
})
export class NexaConfirmDialog {
  readonly confirmTitle = input<string>();
  readonly description = input<string>();
  /** What will happen, as a list. */
  readonly consequences = input<readonly string[]>([]);
  readonly color = input<ConfirmDialogColor>("danger");
  /** People have to type this first, such as the name of the project. */
  readonly phrase = input<string>();
  readonly ignoreCase = input(false, { transform: booleanAttribute });
  readonly hideIcon = input(false, { transform: booleanAttribute });
  /** Does it. While a promise runs the button waits; a text or an error shows what went wrong. */
  readonly action = input<() => ConfirmResult | Promise<ConfirmResult>>();
  readonly labels = input<Partial<ConfirmDialogLabels>>();
  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** It is done, and the dialog is closed. */
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected readonly id = createId("nexa-confirm");
  protected readonly iconPath = CONFIRM_DIALOG_ICON_PATH;
  protected readonly ownIcon = contentChild(NexaConfirmDialogIcon);
  protected readonly texts = computed(() => ({ ...CONFIRM_DIALOG_LABELS, ...this.labels() }));
  protected readonly typed = signal("");
  protected readonly busy = signal(false);
  protected readonly error = signal("");
  protected readonly right = computed(() =>
    matchesPhrase(this.typed(), { phrase: this.phrase(), ignoreCase: this.ignoreCase() }),
  );

  show(): void {
    this.open.set(true);
  }
  protected cancel(): void {
    if (this.busy() || !this.open()) return;
    this.open.set(false);
    this.cancelled.emit();
  }
  protected reset(): void {
    this.typed.set("");
    this.error.set("");
  }
  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    event.stopPropagation();
    if (!this.right() || this.busy()) return;
    this.busy.set(true);
    this.error.set("");
    const result = await runConfirm(this.action(), this.texts());
    this.busy.set(false);
    if (!result.close) {
      this.error.set(result.error);
      return;
    }
    this.open.set(false);
    this.confirmed.emit();
  }
}

/** Opens it: `<button nexaButton [nexaConfirmDialogTrigger]="dialog">`. */
@Directive({
  selector: "[nexaConfirmDialogTrigger]",
  host: {
    "aria-haspopup": "dialog",
    "[attr.aria-expanded]": "dialog().open()",
    "(click)": "dialog().show()",
  },
})
export class NexaConfirmDialogTrigger {
  readonly dialog = input.required<NexaConfirmDialog>({ alias: "nexaConfirmDialogTrigger" });
}

/** Everything needed for a confirm dialog, for one `imports` entry. */
export const NEXA_CONFIRM_DIALOG = [
  NexaConfirmDialog,
  NexaConfirmDialogIcon,
  NexaConfirmDialogTrigger,
] as const;
