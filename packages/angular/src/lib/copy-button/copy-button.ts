import {
  Component,
  DestroyRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import {
  COPY_ICON_PATHS,
  VISUALLY_HIDDEN_CLASS,
  createCopier,
  getCopyLabel,
  type CopyLabels,
  type CopySource,
  type CopyStatus,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * Copies a text, and shows a tick when that worked.
 *
 *   <button nexaCopyButton copyValue="pnpm add @nexa-ui/angular"></button>
 *   <button nexaCopyButton iconOnly [copyValue]="getLink" [labels]="{ copy: 'Copy the link' }"></button>
 */
@Component({
  selector: "button[nexaCopyButton]",
  imports: [NexaPathIcon],
  host: {
    class: "nexa-copy-button",
    "[attr.data-status]": "status()",
    "[attr.aria-label]": "iconOnly() ? idleLabel() : null",
    "(click)": "copier.copy()",
  },
  template: `<svg nexaPathIcon [d]="iconPath()" />
    @if (!iconOnly()) {
      {{ currentLabel() }}
    }`,
})
export class NexaCopyButton extends NexaButton {
  /** The text to copy, or a function that makes it when the button is pressed. */
  readonly copyValue = input.required<CopySource>();
  readonly labels = input<Partial<CopyLabels>>({});
  /** How long "Copied" stays, in ms. */
  readonly timeout = input(undefined, { transform: optionalNumber });
  readonly copied = output<string>();
  readonly copyFailed = output<unknown>();

  protected override readonly defaults = { variant: "secondary" } as const;
  protected readonly status = signal<CopyStatus>("idle");
  protected readonly iconPath = computed(() => COPY_ICON_PATHS[this.status()]);
  protected readonly idleLabel = computed(() => getCopyLabel("idle", this.labels()));
  protected readonly currentLabel = computed(() => getCopyLabel(this.status(), this.labels()));
  protected readonly copier = createCopier({
    getSource: () => this.copyValue(),
    getTimeout: () => this.timeout(),
    onStatus: (status) => this.status.set(status),
    onCopied: (text) => this.copied.emit(text),
    onError: (error) => this.copyFailed.emit(error),
  });

  constructor() {
    super();
    // Next to the button, because screen readers don't look for news inside one.
    let news: HTMLElement | null = null;
    afterRenderEffect(() => {
      const text = this.status() === "idle" ? "" : this.currentLabel();
      if (!news) {
        news = this.element.ownerDocument.createElement("span");
        news.className = VISUALLY_HIDDEN_CLASS;
        news.setAttribute("role", "status");
        this.element.after(news);
      }
      news.textContent = text;
    });
    inject(DestroyRef).onDestroy(() => {
      this.copier.destroy();
      news?.remove();
    });
  }
}
