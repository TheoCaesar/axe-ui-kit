import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChildren,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
} from "@angular/core";
import {
  STEPPER_CHECK_ICON_PATH,
  STEPPER_ERROR_ICON_PATH,
  STEPPER_LABELS,
  clampStep,
  createId,
  getStepClassName,
  getStepIds,
  getStepIndicator,
  getStepStatus,
  getStepStatusText,
  getStepperClassName,
  isStepClickable,
  type StepOptions,
  type StepperLabelPosition,
  type StepperLabels,
  type StepperOptions,
  type StepperOrientation,
  type StepperSize,
  type StepperVariant,
} from "@nexa-ui/core";
import { NgTemplateOutlet } from "@angular/common";

/**
 *   <nexa-stepper [(value)]="step">
 *     <ol nexaStepperList aria-label="Checkout">
 *       <li nexaStep label="Address"></li>
 *       <li nexaStep label="Payment" description="Card or invoice"></li>
 *     </ol>
 *     <div [nexaStepperPanel]="0">…</div>
 *     <div [nexaStepperPanel]="1">…</div>
 *     <div nexaStepperPanel="complete">All done!</div>
 *     <button nexaButton nexaStepperPrevious variant="secondary">Back</button>
 *     <button nexaButton nexaStepperNext>Next</button>
 *   </nexa-stepper>
 *
 * To check a step before going on, use your own button and call `next()`:
 * `<nexa-stepper #s="nexaStepper">` and `(click)="form.valid && s.next()"`.
 */
@Component({
  selector: "nexa-stepper",
  exportAs: "nexaStepper",
  template: "<ng-content />",
  host: { "[class]": "className()", style: "display: block" },
})
export class NexaStepper {
  readonly orientation = input<StepperOrientation>();
  readonly variant = input<StepperVariant>();
  readonly size = input<StepperSize>();
  /** Text next to the circle or under it (horizontal only). */
  readonly labelPosition = input<StepperLabelPosition>();
  /** Steps can be clicked. */
  readonly clickable = input(false, { transform: booleanAttribute });
  /** With `clickable`: only go back; new steps open through the Next button. */
  readonly linear = input(true, { transform: booleanAttribute });
  /** Texts, for translation. */
  readonly labels = input<Partial<StepperLabels>>({});

  /** Index of the current step, from 0. The number of steps means "all done". Supports `[(value)]`. */
  readonly value = model(0);

  /** @internal */
  readonly baseId = createId("nexa-stepper");
  // forwardRef: NexaStep is declared further down this file, see NexaTabs.
  private readonly allSteps = contentChildren(
    forwardRef(() => NexaStep),
    { descendants: true },
  );
  /** @internal This stepper's steps, in order (a nested stepper has its own). */
  readonly steps = computed(() => this.allSteps().filter((step) => step.root === this));

  readonly count = computed(() => this.steps().length);
  readonly isFirst = computed(() => this.value() <= 0);
  readonly isLast = computed(() => this.value() === this.count() - 1);
  readonly isComplete = computed(() => this.count() > 0 && this.value() >= this.count());

  /** @internal */
  readonly options = computed<StepperOptions>(() => ({
    orientation: this.orientation(),
    variant: this.variant(),
    size: this.size(),
    labelPosition: this.labelPosition(),
    clickable: this.clickable(),
    linear: this.linear(),
  }));
  /** @internal */
  readonly texts = computed<StepperLabels>(() => ({ ...STEPPER_LABELS, ...this.labels() }));
  protected readonly className = computed(() => getStepperClassName(this.options()));

  setStep(step: number): void {
    this.value.set(clampStep(step, this.count()));
  }
  next(): void {
    this.setStep(this.value() + 1);
  }
  previous(): void {
    this.setStep(this.value() - 1);
  }
}

/** The steps, in order. Give it an `aria-label`. */
@Directive({ selector: "ol[nexaStepperList]", host: { class: "nexa-stepper__list" } })
export class NexaStepperList {}

/** Shown in the circle instead of the number: `<svg nexaStepIcon …>`. */
@Directive({ selector: "[nexaStepIcon]" })
export class NexaStepIcon {}

/** One step. Content inside it shows while it is the current one (for vertical steppers). */
@Component({
  selector: "li[nexaStep]",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <ng-template #header>
      <span class="nexa-stepper__indicator" aria-hidden="true">
        @switch (indicator()) {
          @case ("loading") {
            <span class="nexa-stepper__spinner"></span>
          }
          @case ("number") {
            <ng-content select="[nexaStepIcon]">{{ index() + 1 }}</ng-content>
          }
          @default {
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path [attr.d]="indicator() === 'error' ? errorPath : checkPath" />
            </svg>
          }
        }
      </span>
      <span class="nexa-stepper__text">
        <span class="nexa-stepper__label" [id]="labelId()">{{ label() }}</span>
        @if (description()) {
          <span class="nexa-stepper__description">{{ description() }}</span>
        }
        @if (optional()) {
          <span class="nexa-stepper__optional">{{ root.texts().optional }}</span>
        }
        @if (statusText()) {
          <span class="nexa-stepper__status">{{ statusText() }}</span>
        }
      </span>
    </ng-template>

    @if (canClick()) {
      <button
        type="button"
        class="nexa-stepper__header"
        [attr.aria-current]="ariaCurrent()"
        (click)="root.setStep(index())"
      >
        <ng-container [ngTemplateOutlet]="header" />
      </button>
    } @else {
      <div class="nexa-stepper__header" [attr.aria-current]="ariaCurrent()">
        <ng-container [ngTemplateOutlet]="header" />
      </div>
    }
    <span class="nexa-stepper__separator" aria-hidden="true"></span>
    <div class="nexa-stepper__inline" [hidden]="status() !== 'current'"><ng-content /></div>
  `,
})
export class NexaStep {
  readonly label = input.required<string>();
  readonly description = input<string>();
  /** Shows "Optional" under the label. */
  readonly optional = input(false, { transform: booleanAttribute });
  /** Overrides "every step before the current one is complete". */
  readonly completed = input<boolean | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null ? undefined : booleanAttribute(v)),
  });
  readonly error = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  /** @internal */
  readonly root = inject(NexaStepper);
  protected readonly checkPath = STEPPER_CHECK_ICON_PATH;
  protected readonly errorPath = STEPPER_ERROR_ICON_PATH;

  private readonly step = computed<StepOptions>(() => ({
    completed: this.completed(),
    error: this.error(),
    loading: this.loading(),
    disabled: this.disabled(),
  }));
  protected readonly index = computed(() => this.root.steps().indexOf(this));
  protected readonly status = computed(() =>
    getStepStatus(this.index(), this.root.value(), this.completed()),
  );
  protected readonly indicator = computed(() => getStepIndicator(this.status(), this.step()));
  protected readonly statusText = computed(() => getStepStatusText(this.indicator(), this.root.texts()));
  protected readonly ariaCurrent = computed(() => (this.status() === "current" ? "step" : null));
  protected readonly labelId = computed(() => getStepIds(this.root.baseId, this.index()).label);
  protected readonly className = computed(() => getStepClassName(this.status(), this.step()));
  protected readonly canClick = computed(() =>
    isStepClickable(this.index(), this.root.value(), this.root.options(), this.step()),
  );
}

/** The content of one step, or of "complete". Stays in the page while hidden, so forms keep their values. */
@Directive({
  selector: "[nexaStepperPanel]",
  host: {
    class: "nexa-stepper__panel",
    role: "group",
    "[id]": "ids()?.panel ?? ''",
    "[attr.aria-labelledby]": "ids()?.label ?? null",
    "[hidden]": "!visible()",
  },
})
export class NexaStepperPanel {
  /** Which step this belongs to, from 0; "complete" shows after the last step. */
  readonly step = input.required<number | "complete", unknown>({
    alias: "nexaStepperPanel",
    transform: (v: unknown) => (v === "complete" ? v : numberAttribute(v)),
  });
  private readonly root = inject(NexaStepper);
  protected readonly ids = computed(() => {
    const step = this.step();
    return step === "complete" ? null : getStepIds(this.root.baseId, step);
  });
  protected readonly visible = computed(() =>
    this.step() === "complete" ? this.root.isComplete() : this.step() === this.root.value(),
  );
}

/*
 * A disabled button would lose keyboard focus the moment the end is reached,
 * so these only look disabled (aria-disabled); core's clampStep ignores the click.
 */

/** Goes to the next step; after the last one, to "complete". */
@Directive({
  selector: "button[nexaStepperNext]",
  host: {
    type: "button",
    "[attr.aria-disabled]": "root.isComplete() ? 'true' : null",
    "(click)": "root.next()",
  },
})
export class NexaStepperNext {
  protected readonly root = inject(NexaStepper);
}

@Directive({
  selector: "button[nexaStepperPrevious]",
  host: {
    type: "button",
    "[attr.aria-disabled]": "root.isFirst() ? 'true' : null",
    "(click)": "root.previous()",
  },
})
export class NexaStepperPrevious {
  protected readonly root = inject(NexaStepper);
}

/** Everything needed for a stepper, for one `imports` entry. */
export const NEXA_STEPPER = [
  NexaStepper,
  NexaStepperList,
  NexaStep,
  NexaStepIcon,
  NexaStepperPanel,
  NexaStepperNext,
  NexaStepperPrevious,
] as const;
