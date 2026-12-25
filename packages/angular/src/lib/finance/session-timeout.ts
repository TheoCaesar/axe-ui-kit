import {
  Component,
  DOCUMENT,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
  untracked,
} from "@angular/core";
import {
  SESSION_TIMEOUT_LABELS,
  createSessionTimer,
  formatClock,
  watchActivity,
  type SessionTimeoutLabels,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_DIALOG } from "../dialog/dialog";
import { NexaCircularProgress } from "../progress/progress";
import { optionalNumber } from "../utils/floating";

/**
 * Asks "Are you still there?" before it signs somebody out. Put it once in your app.
 *
 *   <nexa-session-timeout timeout="300" warning="60" (timedOut)="signOut()" (stayed)="refreshSession()" />
 */
@Component({
  selector: "nexa-session-timeout",
  imports: [NexaButton, NexaCircularProgress, ...NEXA_DIALOG],
  template: `
    <nexa-dialog
      size="sm"
      dialogRole="alertdialog"
      [closeOnBackdropClick]="false"
      [showCloseButton]="false"
      [open]="left() !== null"
      (openChange)="!$event && stay()"
    >
      <h2 nexaDialogTitle>{{ texts().title }}</h2>
      <div nexaDialogBody>
        <div class="nexa-session">
          <span aria-hidden="true">
            <nexa-circular-progress
              showValue
              [value]="(seconds() / warning()) * 100"
              [color]="seconds() <= 10 ? 'danger' : 'warning'"
              [formatValue]="formatLeft()"
            />
          </span>
          <p nexaDialogDescription aria-hidden="true">{{ texts().text(clock()) }}</p>
          <!-- Not every second: that would never stop talking. -->
          <span class="nexa-visually-hidden" role="status">{{ texts().text(spokenClock()) }}</span>
        </div>
      </div>
      <div nexaDialogFooter>
        <button nexaButton type="button" variant="secondary" (click)="leave()">{{ texts().leave }}</button>
        <button nexaButton type="button" data-autofocus (click)="stay()">{{ texts().stay }}</button>
      </div>
    </nexa-dialog>
  `,
})
export class NexaSessionTimeout {
  /** Seconds without doing anything until somebody is signed out. */
  readonly timeout = input(300, { transform: (value: number | string) => optionalNumber(value) ?? 300 });
  /** Seconds before the end that the question comes. People need at least 20 (WCAG 2.2.1). */
  readonly warning = input(60, { transform: (value: number | string) => optionalNumber(value) ?? 60 });
  /** Stops the clock, such as while nobody is signed in. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Tabs with the same name keep each other signed in. */
  readonly storageKey = input<string>();
  readonly labels = input<Partial<SessionTimeoutLabels>>();
  /** Sign them out here. Also after "Sign out now". */
  readonly timedOut = output<void>();
  /** They stay. Tell your server, so that it keeps the session too. */
  readonly stayed = output<void>();

  protected readonly left = signal<number | null>(null);
  protected readonly seconds = computed(() => this.left() ?? 0);
  protected readonly clock = computed(() => formatClock(this.seconds()));
  protected readonly spokenClock = computed(() =>
    formatClock(Math.min(this.warning(), Math.ceil(this.seconds() / 10) * 10)),
  );
  protected readonly formatLeft = computed(() => {
    const clock = this.clock();
    return () => clock;
  });
  protected readonly texts = computed(() => ({ ...SESSION_TIMEOUT_LABELS, ...this.labels() }));
  private timer?: ReturnType<typeof createSessionTimer>;

  constructor() {
    const document = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      if (this.disabled()) return;
      const options = {
        timeout: this.timeout() * 1000,
        warning: this.warning() * 1000,
        storageKey: this.storageKey(),
        onChange: (seconds: number | null) => this.left.set(seconds),
        onTimeout: () => this.timedOut.emit(),
      };
      const timer = createSessionTimer(options);
      this.timer = timer;
      const unwatch = watchActivity(document, timer);
      untracked(() => timer.start());
      onCleanup(() => {
        unwatch();
        timer.stop();
        this.left.set(null);
      });
    });
  }

  protected stay(): void {
    this.timer?.start();
    this.stayed.emit();
  }
  protected leave(): void {
    this.timer?.stop();
    this.left.set(null);
    this.timedOut.emit();
  }
}
