import {
  Component,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { TERMS_LABELS, createId, getFinanceBoxClassName, getReadPart, type TermsLabels } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NexaFinanceBox } from "./finance-base";

/**
 * Terms you have to scroll through before you can accept them.
 *
 *   <nexa-terms-acceptance version="Version 4" (accepted)="save()">…</nexa-terms-acceptance>
 */
@Component({
  selector: "nexa-terms-acceptance",
  imports: [NexaButton, NexaCheckbox],
  host: { role: "group", "[class]": "className()", "[attr.aria-labelledby]": "titleId" },
  template: `
    <div class="nexa-terms__header">
      <h2 [id]="titleId" class="nexa-finance-title">{{ termsTitle() ?? texts().title }}</h2>
      @if (version()) {
        <span class="nexa-terms__version">{{ version() }}</span>
      }
    </div>
    <div class="nexa-terms__progress" aria-hidden="true">
      <span [style.--nexa-terms-part]="open() ? 1 : part()"></span>
    </div>
    <div
      #box
      class="nexa-terms__text"
      role="region"
      tabindex="0"
      [style.max-height]="height()"
      [attr.aria-labelledby]="titleId"
      (scroll)="measure()"
    >
      <ng-content />
    </div>
    @if (!skipReading()) {
      <p class="nexa-terms__hint" role="status">{{ isRead() ? texts().readAll : texts().scrollHint }}</p>
    }
    @if (!hideCheckbox()) {
      <nexa-checkbox
        [checked]="agreed()"
        (checkedChange)="agreed.set($event === true)"
        [disabled]="!open()"
        >{{ texts().agree }}</nexa-checkbox
      >
    }
    <div class="nexa-finance-actions">
      @if (declinable()) {
        <button nexaButton type="button" variant="secondary" [disabled]="loading()" (click)="declined.emit()">
          {{ texts().decline }}
        </button>
      }
      <button
        nexaButton
        type="button"
        [loading]="loading()"
        [disabled]="!open() || (!hideCheckbox() && !agreed())"
        (click)="accepted.emit()"
      >
        {{ texts().accept }}
      </button>
    </div>
  `,
})
export class NexaTermsAcceptance extends NexaFinanceBox {
  /** Default: "Terms and conditions". */
  readonly termsTitle = input<string>();
  /** Such as "Version 4, 1 December 2026". */
  readonly version = input<string>();
  /** Shows a second button. */
  readonly declinable = input(false, { transform: booleanAttribute });
  /** People can agree without scrolling to the end. */
  readonly skipReading = input(false, { transform: booleanAttribute });
  /** Leaves out the checkbox: the button is enough. */
  readonly hideCheckbox = input(false, { transform: booleanAttribute });
  /** Height of the text: a number of px, or a CSS size. */
  readonly maxHeight = input<number | string>(280);
  /** Your server is saving it. */
  readonly loading = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<TermsLabels>>();
  readonly accepted = output<void>();
  readonly declined = output<void>();
  /** Once, at the end of the text. */
  readonly readToEnd = output<void>();

  protected readonly titleId = createId("nexa-terms");
  protected readonly part = signal(0);
  protected readonly isRead = signal(false);
  protected readonly agreed = signal(false);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>("box");
  protected readonly texts = computed(() => ({ ...TERMS_LABELS, ...this.labels() }));
  protected readonly open = computed(() => this.isRead() || this.skipReading());
  protected readonly height = computed(() => {
    const height = this.maxHeight();
    return Number.isNaN(Number(height)) ? String(height) : `${height}px`;
  });
  protected readonly className = computed(() =>
    getFinanceBoxClassName("terms", { variant: this.variant(), bordered: this.bordered() }),
  );

  constructor() {
    super();
    // A short text is read at once, and a rotated phone makes another text short.
    afterRenderEffect((onCleanup) => {
      const box = this.box().nativeElement;
      this.measure();
      if (typeof ResizeObserver === "undefined") return;
      const observer = new ResizeObserver(() => this.measure());
      observer.observe(box);
      onCleanup(() => observer.disconnect());
    });
  }

  protected measure(): void {
    const box = this.box().nativeElement;
    if (box.clientHeight === 0) return;
    const part = getReadPart(box);
    this.part.set(part);
    if (part < 1 || this.isRead()) return;
    this.isRead.set(true);
    this.readToEnd.emit();
  }
}
