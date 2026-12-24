import {
  Component,
  DestroyRef,
  type Signal,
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
  OFFLINE_ICON_PATHS,
  OFFLINE_LABELS,
  createOfflineTracker,
  getOfflineBannerClassName,
  isOnline,
  watchOnline,
  type OfflineBannerPlacement,
  type OfflineLabels,
  type OfflineStatus,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** Is there a network? For your own message, or to switch a button off: `readonly online = injectOnline()`. */
export function injectOnline(): Signal<boolean> {
  const online = signal(isOnline());
  inject(DestroyRef).onDestroy(watchOnline((value) => online.set(value)));
  return online.asReadonly();
}

/** Tells when the internet is gone, and when it is back: `<nexa-offline-banner />`. */
@Component({
  selector: "nexa-offline-banner",
  imports: [NexaPathIcon],
  host: { role: "status", "[class]": "className()" },
  template: `
    @if (shown(); as status) {
      <div class="nexa-offline__bar" [attr.data-status]="status">
        <svg nexaPathIcon [d]="icons[status]" />
        <span class="nexa-offline__text">{{ texts()[status] }}</span>
        @if (status === "offline" && showRetry()) {
          <button type="button" class="nexa-offline__retry" (click)="retry.emit()">
            {{ texts().retry }}
          </button>
        }
      </div>
    }
  `,
})
export class NexaOfflineBanner {
  /** At the top or bottom of the window, or "static": where you put it. */
  readonly placement = input<OfflineBannerPlacement>();
  /** Tells it yourself, for example after a request failed. Default: what the browser says. */
  readonly online = input<boolean>();
  /** How long "you are back online" stays, in ms. */
  readonly restoredTime = input(undefined, { transform: optionalNumber });
  /** A "Try again" button, which emits `(retry)`. */
  readonly showRetry = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<OfflineLabels>>({});
  readonly retry = output<void>();

  protected readonly icons = OFFLINE_ICON_PATHS;
  protected readonly texts = computed(() => ({ ...OFFLINE_LABELS, ...this.labels() }));
  protected readonly className = computed(() => getOfflineBannerClassName({ placement: this.placement() }));
  private readonly browserOnline = injectOnline();
  private readonly isOnline = computed(() => this.online() ?? this.browserOnline());
  private readonly status = signal<OfflineStatus>("online");
  protected readonly shown = computed(() => {
    const status = this.status();
    return status === "online" ? null : status;
  });

  constructor() {
    const tracker = computed(() =>
      createOfflineTracker((status) => this.status.set(status), this.restoredTime()),
    );
    afterRenderEffect((onCleanup) => {
      const current = tracker();
      onCleanup(() => current.destroy());
    });
    afterRenderEffect(() => {
      const [current, online] = [tracker(), this.isOnline()];
      untracked(() => current.set(online));
    });
  }
}
