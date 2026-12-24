import {
  Component,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  linkedSignal,
  output,
  untracked,
} from "@angular/core";
import {
  IMAGE_FALLBACK_ICON_PATH,
  IMAGE_FALLBACK_LABEL,
  getImageClassName,
  getImageRatio,
  getImageStatus,
  type ImageFit,
  type ImageRadius,
  type ImageStatus,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** In place of the message when the picture can't be loaded: `<p nexaImageFallback>…</p>`. */
@Directive({ selector: "[nexaImageFallback]" })
export class NexaImageFallback {}

/**
 * A picture that keeps its place while it loads, and has an answer when that fails.
 *
 *   <nexa-image src="/lake.jpg" alt="A lake" ratio="16/9" caption="The lake in May" />
 *   <nexa-image src="/chart.png" darkSrc="/chart-dark.png" alt="Sales went up" />
 */
@Component({
  selector: "nexa-image",
  imports: [NexaPathIcon],
  host: {
    "[class]": "className()",
    "[attr.role]": "caption() ? 'figure' : null",
    "[attr.data-status]": "status()",
  },
  template: `
    <div class="nexa-image__frame" [style.aspect-ratio]="aspectRatio() ?? null">
      @for (image of images(); track image.source) {
        <img
          [class]="image.className"
          [attr.alt]="alt()"
          [attr.sizes]="sizes() ?? null"
          [attr.srcset]="image.srcset ?? null"
          [attr.loading]="eager() && !darkSrc() ? 'eager' : 'lazy'"
          [attr.src]="image.source"
          (load)="change('loaded')"
          (error)="change('error')"
        />
      }
      @if (status() === "error") {
        <ng-content select="[nexaImageFallback]" />
        @if (!ownFallback()) {
          <div
            class="nexa-image__fallback"
            [attr.role]="alt() ? 'img' : null"
            [attr.aria-label]="alt() || null"
          >
            <svg nexaPathIcon [d]="fallbackPath" />
            <span>{{ fallbackLabel() }}</span>
          </div>
        }
      }
    </div>
    @if (caption()) {
      <div class="nexa-image__caption">{{ caption() }}</div>
    }
  `,
})
export class NexaImage {
  readonly src = input.required<string>();
  /** Another picture for the dark theme. The browser only loads the one that is on screen. */
  readonly darkSrc = input<string>();
  /** What is on the picture. Use an empty text when it is only decoration. */
  readonly alt = input.required<string>();
  /** Width by height: "16/9", "1:1" or 1.5. The place is then kept while the picture loads. */
  readonly ratio = input<number | string>();
  /** How a picture of another shape fills its place. */
  readonly fit = input<ImageFit>();
  readonly radius = input<ImageRadius>();
  /** A thin line around it, for a picture with the colour of the page. */
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly srcset = input<string>();
  readonly sizes = input<string>();
  /** Loads the picture right away, for what is on screen at the start. Others wait until you scroll near. */
  readonly eager = input(false, { transform: booleanAttribute });
  readonly fallbackLabel = input(IMAGE_FALLBACK_LABEL);
  /** Below the picture. */
  readonly caption = input<string>();
  readonly statusChange = output<ImageStatus>();

  protected readonly fallbackPath = IMAGE_FALLBACK_ICON_PATH;
  protected readonly ownFallback = contentChild(NexaImageFallback);
  protected readonly images = computed(() => {
    const [light, dark, srcset] = [this.src(), this.darkSrc(), this.srcset()];
    const name = "nexa-image__img";
    if (!dark) return [{ source: light, srcset, className: name }];
    return [
      { source: light, srcset, className: `${name} ${name}--light` },
      { source: dark, srcset: undefined, className: `${name} ${name}--dark` },
    ];
  });
  /** Another picture starts all over. */
  protected readonly status = linkedSignal<unknown, ImageStatus>({
    source: this.images,
    computation: () => "loading",
  });
  protected readonly aspectRatio = computed(() => getImageRatio(this.ratio()));
  protected readonly className = computed(() =>
    getImageClassName({ fit: this.fit(), radius: this.radius(), bordered: this.bordered() }),
  );

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // One from the server can be done before Angular listens.
    afterRenderEffect(() => {
      this.images();
      untracked(() => {
        for (const image of element.querySelectorAll<HTMLImageElement>(".nexa-image__img"))
          if (image.complete && image.currentSrc) this.change(getImageStatus(image));
      });
    });
  }

  protected change(status: ImageStatus): void {
    if (status === this.status()) return;
    this.status.set(status);
    this.statusChange.emit(status);
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_IMAGE = [NexaImage, NexaImageFallback] as const;
