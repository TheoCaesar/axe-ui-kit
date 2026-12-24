import {
  Component,
  DOCUMENT,
  Directive,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
  viewChild,
} from "@angular/core";
import {
  LOADING_OVERLAY_DELAY,
  LOADING_OVERLAY_LABEL,
  getLoadingOverlayClassName,
  setBusy,
  type LoadingOverlayVeil,
} from "@nexa-ui/core";
import { NexaLoader } from "../loader/loader";

/** In place of the moving dots: `<nexa-spinner nexaLoadingOverlayLoader />`. */
@Directive({ selector: "[nexaLoadingOverlayLoader]" })
export class NexaLoadingOverlayLoader {}

/**
 * A veil over a part of the page while it is busy. Nothing below it can be used.
 *
 *   <nexa-loading-overlay [loading]="saving()" label="Saving…">…</nexa-loading-overlay>
 */
@Component({
  selector: "nexa-loading-overlay",
  imports: [NexaLoader],
  host: { style: "display: block", "[class]": "className()" },
  template: `
    <div #content class="nexa-loading-overlay__content"><ng-content /></div>
    <div class="nexa-loading-overlay__status" role="status">
      @if (loading()) {
        <div class="nexa-loading-overlay__veil" [style.--nexa-overlay-delay]="delay() + 'ms'">
          <div class="nexa-loading-overlay__box">
            <ng-content select="[nexaLoadingOverlayLoader]" />
            @if (!ownLoader()) {
              <nexa-loader label="" />
            }
            @if (label()) {
              <span>{{ label() }}</span>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class NexaLoadingOverlay {
  readonly loading = input.required({ transform: booleanAttribute });
  /** What is going on: "Saving…". */
  readonly label = input(LOADING_OVERLAY_LABEL);
  /** Waits this long before it shows, in ms, so that something fast doesn't flicker. */
  readonly delay = input(LOADING_OVERLAY_DELAY, { transform: numberAttribute });
  /** How much of the content still shows through. */
  readonly veil = input<LoadingOverlayVeil>();
  readonly blur = input(false, { transform: booleanAttribute });
  /** Over the whole window. */
  readonly fullScreen = input(false, { transform: booleanAttribute });

  protected readonly ownLoader = contentChild(NexaLoadingOverlayLoader);
  private readonly content = viewChild.required<ElementRef<HTMLElement>>("content");
  protected readonly className = computed(() =>
    getLoadingOverlayClassName({ veil: this.veil(), blur: this.blur(), fullScreen: this.fullScreen() }),
  );

  constructor() {
    const document = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      if (this.loading()) onCleanup(setBusy(this.content().nativeElement, document));
    });
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_LOADING_OVERLAY = [NexaLoadingOverlay, NexaLoadingOverlayLoader] as const;
