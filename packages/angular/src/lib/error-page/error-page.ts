import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChild,
  input,
  numberAttribute,
} from "@angular/core";
import {
  ERROR_PAGE_ICON_PATHS,
  ERROR_PAGE_TEXTS,
  getErrorPageClassName,
  type ErrorPageCode,
  type ErrorPageSize,
} from "@nexa-ui/core";

/** Your own picture in place of the icon: `<img nexaErrorPageMedia …>`. */
@Directive({ selector: "[nexaErrorPageMedia]" })
export class NexaErrorPageMedia {}

/**
 * What people see when a page can't be shown. Put a way out in it.
 *
 *   <nexa-error-page code="404"><a nexaButton routerLink="/">Go home</a></nexa-error-page>
 */
@Component({
  selector: "nexa-error-page",
  host: { "[class]": "className()" },
  template: `
    @if (!hideMedia()) {
      <div class="nexa-error-page__media">
        <ng-content select="[nexaErrorPageMedia]" />
        @if (!ownMedia()) {
          <svg
            class="nexa-error-page__icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path [attr.d]="iconPath()" />
          </svg>
        }
      </div>
    }
    @if (!hideCode() && code() !== "offline") {
      <p class="nexa-error-page__code">{{ code() }}</p>
    }
    @switch (headingLevel()) {
      @case (2) {
        <h2 class="nexa-error-page__title">{{ heading() }}</h2>
      }
      @case (3) {
        <h3 class="nexa-error-page__title">{{ heading() }}</h3>
      }
      @default {
        <h1 class="nexa-error-page__title">{{ heading() }}</h1>
      }
    }
    <div class="nexa-error-page__description">{{ description() ?? texts().description }}</div>
    <div class="nexa-error-page__actions"><ng-content /></div>
    @if (reference()) {
      <p class="nexa-error-page__reference">{{ reference() }}</p>
    }
  `,
})
export class NexaErrorPage {
  /** Which texts and icon to use. */
  readonly code = input<ErrorPageCode>("404");
  /** (Not called "title": that would also land on the element, as a browser tooltip.) */
  readonly errorTitle = input<string>();
  readonly description = input<string>();
  /** No picture at all. */
  readonly hideMedia = input(false, { transform: booleanAttribute });
  /** Hides the number. */
  readonly hideCode = input(false, { transform: booleanAttribute });
  /** A number that people can give to support. */
  readonly reference = input<string>();
  /** 1, 2 or 3. */
  readonly headingLevel = input(1, { transform: numberAttribute });
  readonly size = input<ErrorPageSize>();

  protected readonly ownMedia = contentChild(NexaErrorPageMedia);
  protected readonly texts = computed(() => ERROR_PAGE_TEXTS[this.code()]);
  protected readonly heading = computed(() => this.errorTitle() ?? this.texts().title);
  protected readonly iconPath = computed(() => ERROR_PAGE_ICON_PATHS[this.code()]);
  protected readonly className = computed(() => getErrorPageClassName({ size: this.size() }));
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_ERROR_PAGE = [NexaErrorPage, NexaErrorPageMedia] as const;
