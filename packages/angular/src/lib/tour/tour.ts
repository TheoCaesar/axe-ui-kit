import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  Directive,
  type ElementRef,
  TemplateRef,
  afterRenderEffect,
  computed,
  contentChildren,
  inject,
  input,
  model,
  numberAttribute,
  output,
  untracked,
  viewChild,
} from "@angular/core";
import {
  CLOSE_ICON_PATH,
  TOUR_LABELS,
  attachTour,
  attachTourStep,
  createId,
  type FloatingPlacement,
  type TourLabels,
  type TourTarget,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaPathIcon } from "../utils/icon";

/** One step: `<ng-template nexaTourStep target="#search" stepTitle="Search">Find anything.</ng-template>`. */
@Directive({ selector: "ng-template[nexaTourStep]" })
export class NexaTourStep {
  /** What to show: a CSS selector, an element or a function. Without it, the panel is in the middle. */
  readonly target = input<TourTarget<Element>>();
  readonly stepTitle = input<string>();
  /** Which side of the target. */
  readonly placement = input<FloatingPlacement>();
  /** @internal */
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}

/**
 * Shows someone around, one part of the screen at a time.
 *
 *   <nexa-tour [(open)]="open">
 *     <ng-template nexaTourStep stepTitle="Welcome">A short tour.</ng-template>
 *     <ng-template nexaTourStep target="#search" stepTitle="Search">Find anything.</ng-template>
 *   </nexa-tour>
 */
@Component({
  selector: "nexa-tour",
  imports: [NexaButton, NexaPathIcon, NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `
    @if (open() && steps().length > 0) {
      <div #root class="nexa-tour">
        <div #spotlight class="nexa-tour__spotlight"></div>
        <!-- A new panel for each step, so that screen readers read it. -->
        @for (current of shown(); track current) {
          <div
            #panel
            class="nexa-tour__panel"
            role="dialog"
            aria-modal="true"
            tabindex="-1"
            [attr.aria-labelledby]="current.stepTitle() ? id + '-title' : null"
            [attr.aria-describedby]="id + '-content'"
          >
            <div #arrow class="nexa-tour__arrow"></div>
            @if (current.stepTitle()) {
              <h2 class="nexa-tour__title" [id]="id + '-title'">{{ current.stepTitle() }}</h2>
            }
            <div class="nexa-tour__content" [id]="id + '-content'">
              <ng-container [ngTemplateOutlet]="current.template" />
            </div>
            <div class="nexa-tour__footer">
              <span class="nexa-tour__progress">{{ texts().progress(index() + 1, steps().length) }}</span>
              @if (index() > 0) {
                <button nexaButton size="sm" variant="secondary" (click)="back()">{{ texts().back }}</button>
              }
              <button nexaButton size="sm" (click)="next()">
                {{ last() ? texts().done : texts().next }}
              </button>
            </div>
            <button
              type="button"
              class="nexa-tour__close"
              [attr.aria-label]="texts().close"
              (click)="close()"
            >
              <svg nexaPathIcon [d]="closePath" />
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class NexaTour {
  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** Which step, from 0. Supports `[(step)]`. */
  readonly step = model(0);
  readonly labels = input<Partial<TourLabels>>({});
  /** After "Done" on the last step. Stopping halfway only closes it. */
  readonly finished = output<void>();

  protected readonly id = createId("nexa-tour");
  protected readonly closePath = CLOSE_ICON_PATH;
  protected readonly texts = computed(() => ({ ...TOUR_LABELS, ...this.labels() }));
  protected readonly steps = contentChildren(NexaTourStep);
  protected readonly index = computed(() =>
    Math.min(Math.max(numberAttribute(this.step(), 0), 0), this.steps().length - 1),
  );
  /** The step on screen, as a list of one. */
  protected readonly shown = computed(() => this.steps().slice(this.index(), this.index() + 1));
  protected readonly last = computed(() => this.index() === this.steps().length - 1);
  private readonly root = viewChild<ElementRef<HTMLElement>>("root");
  private readonly spotlight = viewChild<ElementRef<HTMLElement>>("spotlight");
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  private readonly arrow = viewChild<ElementRef<HTMLElement>>("arrow");

  constructor() {
    const doc = inject(DOCUMENT);
    // This one first: it remembers where the focus was before the panel takes it.
    afterRenderEffect((onCleanup) => {
      const root = this.root()?.nativeElement;
      if (!root) return;
      untracked(() => {
        // Angular still owns the element and removes it on close.
        doc.body.appendChild(root);
        const stop = attachTour(root, { id: this.id, doc, onClose: () => this.close() });
        onCleanup(() => {
          // If the component is destroyed while open, Angular doesn't remove our moved element.
          root.remove();
          stop();
        });
      });
    });
    afterRenderEffect((onCleanup) => {
      const [panel, spotlight] = [this.panel()?.nativeElement, this.spotlight()?.nativeElement];
      const step = this.steps()[this.index()];
      if (!panel || !spotlight || !step) return;
      const [target, placement] = [step.target(), step.placement()];
      untracked(() =>
        onCleanup(
          attachTourStep(panel, {
            doc,
            spotlight,
            arrow: this.arrow()?.nativeElement,
            target,
            placement,
            onNext: () => this.next(),
            onBack: () => this.back(),
          }),
        ),
      );
    });
  }

  /** Stops the tour. The next time it starts at the beginning. */
  close(): void {
    this.open.set(false);
    this.step.set(0);
  }

  protected next(): void {
    if (!this.last()) {
      this.step.set(this.index() + 1);
      return;
    }
    this.close();
    this.finished.emit();
  }

  protected back(): void {
    if (this.index() > 0) this.step.set(this.index() - 1);
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_TOUR = [NexaTour, NexaTourStep] as const;
