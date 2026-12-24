import {
  Component,
  Directive,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  output,
  signal,
} from "@angular/core";
import {
  CLOSE_ICON_PATH,
  CLOSE_LABEL,
  SITE_BANNER_LABEL,
  getSiteBannerClassName,
  isSiteBannerDismissed,
  rememberSiteBanner,
  type SiteBannerAlign,
  type SiteBannerColor,
  type SiteBannerVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** Decorative icon before the text: `<svg nexaSiteBannerIcon …>`. */
@Directive({ selector: "[nexaSiteBannerIcon]" })
export class NexaSiteBannerIcon {}

/** A button or link after the text: `<a nexaLink color="inherit" nexaSiteBannerAction>Read more</a>`. */
@Directive({ selector: "[nexaSiteBannerAction]" })
export class NexaSiteBannerAction {}

/**
 * One line of news across the top of a site.
 *
 *   <nexa-site-banner closable storageKey="version-2">Version 2 is out.</nexa-site-banner>
 */
@Component({
  selector: "nexa-site-banner",
  imports: [NexaPathIcon],
  host: {
    role: "region",
    "[class]": "className()",
    "[style.display]": "visible() ? null : 'none'",
    "[attr.aria-label]": "label()",
  },
  template: `
    <div class="nexa-site-banner__body">
      <span class="nexa-site-banner__icon" aria-hidden="true"
        ><ng-content select="[nexaSiteBannerIcon]"
      /></span>
      <div class="nexa-site-banner__text"><ng-content /></div>
      <div class="nexa-site-banner__actions"><ng-content select="[nexaSiteBannerAction]" /></div>
    </div>
    @if (closable()) {
      <button
        type="button"
        class="nexa-site-banner__close"
        [attr.aria-label]="closeLabel()"
        (click)="close()"
      >
        <svg nexaPathIcon [d]="closePath" />
      </button>
    }
  `,
})
export class NexaSiteBanner {
  readonly color = input<SiteBannerColor>();
  readonly variant = input<SiteBannerVariant>();
  readonly align = input<SiteBannerAlign>();
  readonly closable = input(false, { transform: booleanAttribute });
  /** Stays at the top while scrolling. */
  readonly sticky = input(false, { transform: booleanAttribute });
  /** A thin line below it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** The browser remembers under this name that it was closed. Use a new name for new news. */
  readonly storageKey = input<string>();
  /** The name of the region for screen readers. */
  readonly label = input(SITE_BANNER_LABEL);
  readonly closeLabel = input(CLOSE_LABEL);
  readonly closed = output<void>();

  protected readonly closePath = CLOSE_ICON_PATH;
  protected readonly visible = signal(true);
  protected readonly className = computed(() =>
    getSiteBannerClassName({
      color: this.color(),
      variant: this.variant(),
      align: this.align(),
      closable: this.closable(),
      sticky: this.sticky(),
      bordered: this.bordered(),
    }),
  );

  constructor() {
    // The server can't know it, so there it always shows.
    afterRenderEffect(() => {
      if (isSiteBannerDismissed(this.storageKey())) this.visible.set(false);
    });
  }

  close(): void {
    rememberSiteBanner(this.storageKey());
    this.visible.set(false);
    this.closed.emit();
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_SITE_BANNER = [NexaSiteBanner, NexaSiteBannerIcon, NexaSiteBannerAction] as const;
