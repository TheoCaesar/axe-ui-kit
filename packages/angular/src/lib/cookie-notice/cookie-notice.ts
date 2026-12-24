import {
  Component,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
  numberAttribute,
  output,
  signal,
} from "@angular/core";
import {
  COOKIE_CATEGORIES,
  COOKIE_NOTICE_LABELS,
  COOKIE_STORAGE_KEY,
  createId,
  getCookieNoticeClassName,
  readCookieChoice,
  saveCookieChoice,
  type CookieCategoryInput,
  type CookieChoice,
  type CookieNoticeLabels,
  type CookieNoticePlacement,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaSwitch } from "../switch/switch";

/**
 * Asks which cookies are fine, and remembers the answer. What you put in it
 * comes in place of the text, for example with a link to your privacy page.
 *
 *   <nexa-cookie-notice (decide)="loadScripts($event)" />
 */
@Component({
  selector: "nexa-cookie-notice",
  imports: [NexaButton, NexaSwitch],
  host: {
    role: "region",
    "[class]": "className()",
    "[style.display]": "visible() ? null : 'none'",
    "[attr.aria-labelledby]": "titleId",
    "[attr.data-choosing]": "choosing() ? '' : null",
  },
  template: `
    <div>
      <h2 class="nexa-cookie-notice__title" [id]="titleId">{{ texts().title }}</h2>
      <div class="nexa-cookie-notice__text">
        <ng-content>{{ texts().text }}</ng-content>
      </div>
    </div>
    @if (choosing()) {
      <div class="nexa-cookie-notice__choices">
        @for (category of categories(); track category.value) {
          <nexa-switch
            size="sm"
            [helperText]="category.description"
            [disabled]="!!category.required"
            [checked]="!!category.required || accepted().includes(category.value)"
            (checkedChange)="toggle(category.value, $event)"
            >{{ category.label }}</nexa-switch
          >
        }
      </div>
    }
    <!-- The first two look the same on purpose: saying no must be as easy as saying yes. -->
    <div class="nexa-cookie-notice__actions">
      <button nexaButton size="sm" (click)="answer('all')">{{ texts().acceptAll }}</button>
      <button nexaButton size="sm" (click)="answer('necessary')">{{ texts().onlyNecessary }}</button>
      <button
        nexaButton
        size="sm"
        variant="secondary"
        [attr.aria-expanded]="choosing() ? null : 'false'"
        (click)="choosing() ? answer(accepted()) : choosing.set(true)"
      >
        {{ choosing() ? texts().save : texts().choose }}
      </button>
    </div>
  `,
})
export class NexaCookieNotice {
  readonly placement = input<CookieNoticePlacement>();
  /** A thin line around it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** The kinds of cookies. The required ones are always on. */
  readonly categories = input<readonly CookieCategoryInput[]>(COOKIE_CATEGORIES);
  /** Shows it again, for a "Cookie settings" link. Default: only for people who have not answered. */
  readonly open = input<boolean>();
  /** The name under which the browser remembers the answer. `null`: don't remember it. */
  readonly storageKey = input<string | null>(COOKIE_STORAGE_KEY);
  /** Raise it when your use of cookies changes; everybody is then asked again. */
  readonly version = input(1, { transform: numberAttribute });
  readonly labels = input<Partial<CookieNoticeLabels>>({});
  /** The answer. Load your scripts here, and at the start with `readCookieChoice()`. */
  readonly decide = output<CookieChoice>();

  protected readonly titleId = createId("nexa-cookie-notice");
  protected readonly texts = computed(() => ({ ...COOKIE_NOTICE_LABELS, ...this.labels() }));
  /** The server doesn't know the answer; showing nothing is better than a notice that flashes. */
  private readonly answered = signal(true);
  protected readonly visible = computed(() => this.open() ?? !this.answered());
  // Every time it opens, it starts with the last answer.
  protected readonly choosing = linkedSignal({ source: this.visible, computation: () => false });
  protected readonly accepted = linkedSignal({
    source: this.visible,
    computation: (): readonly string[] => readCookieChoice(this.storageKey(), this.version())?.accepted ?? [],
  });
  protected readonly className = computed(() =>
    getCookieNoticeClassName({ placement: this.placement(), bordered: this.bordered() }),
  );

  constructor() {
    afterRenderEffect(() => this.answered.set(readCookieChoice(this.storageKey(), this.version()) !== null));
  }

  protected toggle(value: string, on: boolean): void {
    this.accepted.update((old) => (on ? [...old, value] : old.filter((other) => other !== value)));
  }

  protected answer(accepted: readonly string[] | "all" | "necessary"): void {
    const choice = saveCookieChoice(this.categories(), accepted, {
      storageKey: this.storageKey(),
      version: this.version(),
    });
    this.answered.set(true);
    this.decide.emit(choice);
  }
}
