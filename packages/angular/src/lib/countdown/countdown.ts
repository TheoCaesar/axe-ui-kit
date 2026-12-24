import {
  Component,
  Directive,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  input,
  linkedSignal,
  output,
  untracked,
} from "@angular/core";
import {
  getCountdownClassName,
  getCountdownParts,
  getSecondsLeft,
  runCountdown,
  toTime,
  type CountdownSize,
  type CountdownUnit,
  type CountdownVariant,
  type TimeInput,
} from "@nexa-ui/core";

/** Shown in place of the zeros when it is over: `<span nexaCountdownCompleted>We are live!</span>`. */
@Directive({ selector: "[nexaCountdownCompleted]" })
export class NexaCountdownCompleted {}

/** The time left until a moment: `<nexa-countdown to="2027-01-01T00:00:00Z" (completed)="start()" />`. */
@Component({
  selector: "nexa-countdown",
  host: { role: "timer", "[class]": "className()" },
  template: `
    @if (seconds() === 0 && done()) {
      <ng-content select="[nexaCountdownCompleted]" />
    } @else {
      @for (part of parts(); track part.unit) {
        <span class="nexa-countdown__part"
          ><span class="nexa-countdown__value">{{ part.text }}</span
          ><span class="nexa-countdown__unit">{{ part.label }}</span></span
        >
      }
    }
  `,
})
export class NexaCountdown {
  /** The moment it counts to: a Date, a number of ms, or a text such as "2027-01-01T00:00:00Z". */
  readonly to = input.required<TimeInput>();
  /** Which units to show. Without days, the hours go past 24. */
  readonly units = input<readonly CountdownUnit[]>();
  /** Such as "nl". Default: the language of the browser. */
  readonly locale = input<string>();
  /** "boxes": a box for each unit. "text": short, for in a line of text. */
  readonly variant = input<CountdownVariant>();
  readonly size = input<CountdownSize>();
  /** A thin line around the boxes, for a place where their colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** At zero, but not for a moment that was over already. */
  readonly completed = output<void>();

  protected readonly done = contentChild(NexaCountdownCompleted);
  private readonly time = computed(() => toTime(this.to()));
  protected readonly seconds = linkedSignal(() => getSecondsLeft(this.time()));
  protected readonly parts = computed(() =>
    getCountdownParts(this.seconds(), this.units(), { locale: this.locale(), variant: this.variant() }),
  );
  protected readonly className = computed(() =>
    getCountdownClassName({ variant: this.variant(), size: this.size(), bordered: this.bordered() }),
  );

  constructor() {
    afterRenderEffect((onCleanup) => {
      const time = this.time();
      untracked(() =>
        onCleanup(
          runCountdown(
            time,
            (seconds) => this.seconds.set(seconds),
            () => this.completed.emit(),
          ),
        ),
      );
    });
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_COUNTDOWN = [NexaCountdown, NexaCountdownCompleted] as const;
