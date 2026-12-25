import { Component, Directive, booleanAttribute, computed, input, output } from "@angular/core";
import {
  PAGE_HEADER_BACK_ICON_PATH,
  getPageHeaderClassName,
  toHeadingLevel,
  type PageHeaderAlign,
  type PageHeaderSize,
} from "@nexa-ui/core";
import { NexaSkeleton } from "../skeleton/skeleton";
import { NexaPathIcon } from "../utils/icon";
import { NexaSurface } from "../utils/surface";

/** Icon, logo or avatar in front of the title. */
@Directive({ selector: "[nexaPageHeaderMedia]" })
export class NexaPageHeaderMedia {}
/** After the title, such as a status. */
@Directive({ selector: "[nexaPageHeaderBadge]" })
export class NexaPageHeaderBadge {}
/** Small facts below: who made it, when. */
@Directive({ selector: "[nexaPageHeaderMeta]" })
export class NexaPageHeaderMeta {}
/** Buttons. */
@Directive({ selector: "[nexaPageHeaderAction]" })
export class NexaPageHeaderAction {}
/** A picture above it. */
@Directive({ selector: "[nexaPageHeaderCover]" })
export class NexaPageHeaderCover {}

/**
 * The top of a page: where you are, what it is and what you can do. A nexa-breadcrumb in it goes to its
 * own place, and anything without a place goes below: tabs or a filter bar.
 *
 *   <nexa-page-header pageTitle="Invoices" description="Everything you sent">
 *     <button nexaButton nexaPageHeaderAction>New invoice</button>
 *   </nexa-page-header>
 */
@Component({
  selector: "nexa-page-header",
  imports: [NexaPathIcon, NexaSkeleton],
  host: { "[class]": "className()", "[attr.aria-busy]": "loading() || null" },
  template: `
    <div class="nexa-page-header__cover"><ng-content select="[nexaPageHeaderCover]" /></div>
    <div class="nexa-page-header__nav">
      @if (backLabel()) {
        @if (backHref(); as href) {
          <a class="nexa-page-header__back" [href]="href" (click)="back.emit($event)">
            <svg nexaPathIcon [d]="backPath" />{{ backLabel() }}
          </a>
        } @else {
          <button type="button" class="nexa-page-header__back" (click)="back.emit($event)">
            <svg nexaPathIcon [d]="backPath" />{{ backLabel() }}
          </button>
        }
      }
      <ng-content select="nexa-breadcrumb, [nexaPageHeaderNav]" />
    </div>
    <div class="nexa-page-header__main">
      <div class="nexa-page-header__media"><ng-content select="[nexaPageHeaderMedia]" /></div>
      <div class="nexa-page-header__text">
        <div class="nexa-page-header__title-row">
          <div class="nexa-page-header__title" role="heading" [attr.aria-level]="level()">
            @if (loading()) {
              <nexa-skeleton variant="text" width="12rem" />
            } @else {
              {{ pageTitle() }}
            }
          </div>
          @if (!loading()) {
            <div class="nexa-page-header__badges"><ng-content select="[nexaPageHeaderBadge]" /></div>
          }
        </div>
        @if (loading()) {
          <nexa-skeleton variant="text" width="min(24rem, 90%)" />
        } @else {
          @if (description()) {
            <p class="nexa-page-header__description">{{ description() }}</p>
          }
          <div class="nexa-page-header__meta"><ng-content select="[nexaPageHeaderMeta]" /></div>
        }
      </div>
      <div class="nexa-page-header__actions"><ng-content select="[nexaPageHeaderAction]" /></div>
    </div>
    <div class="nexa-page-header__below"><ng-content /></div>
  `,
})
export class NexaPageHeader extends NexaSurface {
  readonly pageTitle = input.required<string>();
  readonly description = input<string>();
  readonly size = input<PageHeaderSize>();
  readonly align = input<PageHeaderAlign>();
  /** Stays at the top while scrolling. */
  readonly sticky = input(false, { transform: booleanAttribute });
  /** Text of a link back, such as "All projects". Goes with `backHref` or `(back)`. */
  readonly backLabel = input<string>();
  readonly backHref = input<string>();
  /** 1 to 6. */
  readonly headingLevel = input<number | string>(1);
  /** Shows grey bars instead of the texts. */
  readonly loading = input(false, { transform: booleanAttribute });
  /** The link back was pressed. */
  readonly back = output<MouseEvent>();

  protected readonly backPath = PAGE_HEADER_BACK_ICON_PATH;
  protected readonly level = computed(() => toHeadingLevel(Number(this.headingLevel())));
  protected readonly className = computed(() =>
    getPageHeaderClassName({
      size: this.size(),
      align: this.align(),
      sticky: this.sticky(),
      variant: this.variant(),
      bordered: this.bordered(),
    }),
  );
}

/** Everything needed for a page header, for one `imports` entry. */
export const NEXA_PAGE_HEADER = [
  NexaPageHeader,
  NexaPageHeaderMedia,
  NexaPageHeaderBadge,
  NexaPageHeaderMeta,
  NexaPageHeaderAction,
  NexaPageHeaderCover,
] as const;
