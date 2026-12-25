import {
  Component,
  DOCUMENT,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import type { ValidatorFn } from "@angular/forms";
import {
  LISTBOX_CHEVRON_ICON_PATH,
  PHONE_LABELS,
  cleanPhoneInput,
  createId,
  formatPhoneNational,
  getCountryName,
  getListboxId,
  getNextOptionIndex,
  getOptionAttributes,
  getOptionId,
  getPhoneCode,
  getPhoneCountries,
  getPhoneProblem,
  parsePhone,
  scrollOptionIntoView,
  searchPhoneCountries,
  settlePhone,
  stripTrunk,
  toPhoneValue,
  type PhoneLabels,
  type PhoneNumber,
  type PhoneProblem,
} from "@nexa-ui/core";
import { NexaWrappedField } from "../finance/finance-base";
import { NexaFlag } from "../finance/flag";
import { NexaFormattedInput } from "../finance/formatted-input";
import { NexaPopover, NexaPopoverTrigger } from "../popover/popover";
import { NexaPathIcon } from "../utils/icon";

/** For a form: `new FormControl("", phoneValidator)`. Gives `{ phone: "short" }` or `{ phone: "long" }`. */
export const phoneValidator: ValidatorFn = (control) => {
  const problem = control.value ? getPhoneProblem(String(control.value)) : null;
  return problem && { phone: problem };
};

/** The countries in the popover. Focus stays in the search field. Only used inside the kit. */
@Component({
  selector: "nexa-phone-countries",
  imports: [NexaFlag],
  host: { style: "display: contents" },
  template: `
    <input
      type="text"
      class="nexa-phone__search"
      data-autofocus
      role="combobox"
      aria-expanded="true"
      aria-autocomplete="list"
      autocomplete="off"
      [attr.aria-controls]="listId"
      [attr.aria-activedescendant]="options().length ? optionId(active()) : null"
      [attr.aria-label]="labels().search"
      [attr.placeholder]="labels().search"
      [value]="query()"
      (input)="search($event)"
      (keydown)="onKeyDown($event)"
    />
    <div
      #list
      class="nexa-phone__list"
      role="listbox"
      [id]="listId"
      [attr.aria-label]="labels().search"
      (mousedown)="$event.preventDefault()"
    >
      @for (row of rows(); track row.option.value) {
        <div
          class="nexa-listbox__option"
          [id]="row.attrs.id"
          [attr.role]="row.attrs.role"
          [attr.aria-selected]="row.attrs['aria-selected']"
          [attr.data-active]="row.attrs['data-active'] ?? null"
          (pointermove)="onPointerMove($event, $index)"
          (click)="choose.emit(row.option.value)"
        >
          <nexa-flag [country]="row.option.value" />
          <span class="nexa-listbox__option-text">{{ row.option.label }}</span>
          <bdi class="nexa-phone__option-code">+{{ row.option.code }}</bdi>
        </div>
      }
    </div>
    <div
      class="nexa-listbox__status"
      role="status"
      [textContent]="options().length === 0 ? labels().noResults : ''"
    ></div>
  `,
})
export class NexaPhoneCountries {
  readonly country = input.required<string>();
  readonly countries = input<readonly string[]>();
  readonly preferred = input<readonly string[]>();
  readonly locale = input<string>();
  readonly labels = input.required<PhoneLabels>();
  readonly choose = output<string>();

  private readonly baseId = createId("nexa-phone");
  private readonly document = inject(DOCUMENT);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>("list");
  private byPointer = false;
  protected readonly listId = getListboxId(this.baseId);
  protected readonly query = signal("");
  private readonly all = computed(() => getPhoneCountries(this.countries(), this.locale(), this.preferred()));
  protected readonly options = computed(() => searchPhoneCountries(this.all(), this.query()));
  protected readonly active = linkedSignal(() =>
    this.query()
      ? 0
      : Math.max(
          0,
          this.all().findIndex((one) => one.value === this.country()),
        ),
  );
  protected readonly rows = computed(() =>
    this.options().map((option, index) => ({
      option,
      attrs: getOptionAttributes(this.baseId, index, {
        selected: option.value === this.country(),
        active: index === this.active(),
      }),
    })),
  );

  constructor() {
    afterRenderEffect(() => {
      this.options();
      const option = this.document.getElementById(this.optionId(this.active()));
      if (option && !this.byPointer) scrollOptionIntoView(this.list().nativeElement, option);
      this.byPointer = false;
    });
  }

  protected optionId(index: number): string {
    return getOptionId(this.baseId, index);
  }
  protected search(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
  protected onPointerMove(event: PointerEvent, index: number): void {
    if ((event.movementX === 0 && event.movementY === 0) || index === this.active()) return;
    this.byPointer = true;
    this.active.set(index);
  }
  protected onKeyDown(event: KeyboardEvent): void {
    if (event.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      const option = this.options()[this.active()];
      if (option) this.choose.emit(option.value);
      return;
    }
    const move = event.key === "ArrowDown" ? "next" : event.key === "ArrowUp" ? "prev" : null;
    if (!move) return;
    event.preventDefault();
    this.active.set(getNextOptionIndex(this.options(), this.active(), move));
  }
}

/**
 * A phone number with its country. People can type it the way they know it; the value is always "+31612345678".
 *
 *   <nexa-phone-input label="Phone" defaultCountry="NL" [(value)]="phone" />
 *   <nexa-phone-input label="Phone" [formControl]="phone" />   with `phoneValidator`
 */
@Component({
  selector: "nexa-phone-input",
  imports: [NexaFlag, NexaFormattedInput, NexaPathIcon, NexaPhoneCountries, NexaPopover, NexaPopoverTrigger],
  host: { class: "nexa-phone" },
  template: `
    <nexa-formatted-input
      fullWidth
      [label]="shownLabel()"
      [ariaLabel]="ariaLabel()"
      [inputId]="inputId()"
      [size]="size()"
      [variant]="variant()"
      [readOnly]="readOnly()"
      [disabled]="isDisabled()"
      [required]="isRequired()"
      autocomplete="tel"
      inputMode="tel"
      [helperText]="helperText()"
      [invalid]="isInvalid() || !!shownProblem()"
      [errorText]="shownProblem() ?? errorText()"
      [placeholder]="placeholder()"
      [ariaDescribedBy]="ariaDescribedBy()"
      [clean]="clean()"
      [format]="format()"
      [value]="state().national"
      (valueChange)="type($event)"
      (entered)="away.set(false)"
      (left)="leave()"
    >
      <button
        nexaPrefix
        type="button"
        class="nexa-phone__country"
        [nexaPopoverTrigger]="list"
        [attr.aria-label]="texts().country(countryName()) + ' +' + code()"
        [disabled]="isDisabled() || readOnly()"
      >
        <nexa-flag [country]="state().country" />
        <bdi class="nexa-phone__code">+{{ code() }}</bdi>
        <svg nexaPathIcon [d]="chevronPath" />
      </button>
    </nexa-formatted-input>
    <nexa-popover
      #list
      panelClass="nexa-phone__panel"
      placement="bottom-start"
      offset="4"
      [ariaLabel]="texts().search"
      [finalFocus]="nativeInput()"
      [(open)]="open"
    >
      @if (open()) {
        <nexa-phone-countries
          [country]="state().country"
          [countries]="countries()"
          [preferred]="preferred()"
          [locale]="locale()"
          [labels]="texts()"
          (choose)="setCountry($event)"
        />
      }
    </nexa-popover>
    @if (name()) {
      <input type="hidden" [name]="name()" [value]="value()" [disabled]="isDisabled()" />
    }
  `,
})
export class NexaPhoneInput extends NexaWrappedField {
  /** ISO code of the country it starts with, such as "NL". */
  readonly defaultCountry = input("US");
  /** Only these countries, as ISO codes. */
  readonly countries = input<readonly string[]>();
  /** These come first in the list. */
  readonly preferred = input<readonly string[]>();
  /** Language of the names of countries, e.g. "nl-NL". */
  readonly locale = input<string>();
  readonly labels = input<Partial<PhoneLabels>>();
  /** The international number without spaces, "+31612345678". Supports `[(value)]`. */
  readonly value = model("");
  /** After every change: what is wrong, or null when the number can be right. */
  readonly checked = output<PhoneProblem | null>();
  readonly countryChange = output<string>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly inner = viewChild.required(NexaFormattedInput);
  protected readonly chevronPath = LISTBOX_CHEVRON_ICON_PATH;
  protected readonly open = signal(false);
  protected readonly away = signal(true);
  protected readonly texts = computed(() => ({ ...PHONE_LABELS, ...this.labels() }));
  /** What is typed stays as it is typed, until another value comes from outside. */
  protected readonly state = linkedSignal<string, PhoneNumber & { value: string }>({
    source: this.value,
    computation: (value, before) =>
      before && before.value.value === value
        ? before.value
        : { ...parsePhone(value, before?.value.country ?? this.defaultCountry()), value },
  });
  protected readonly code = computed(() => getPhoneCode(this.state().country));
  protected readonly countryName = computed(() => getCountryName(this.state().country, this.locale()));
  protected readonly clean = computed(() => {
    const { country } = this.state();
    return (text: string) => cleanPhoneInput(text, country);
  });
  protected readonly format = computed(() => {
    const { country } = this.state();
    return (national: string) => formatPhoneNational(national, country);
  });
  private readonly problem = computed<PhoneProblem | null>(() => {
    const { value, national, country } = this.state();
    return national && !value ? "short" : getPhoneProblem(value, country);
  });
  /** Not while somebody is still typing: every number is too short at first. */
  protected readonly shownProblem = computed(() => {
    const problem = this.problem();
    return this.away() && problem ? this.texts()[problem] : null;
  });
  protected nativeInput(): HTMLElement | null {
    return this.host.querySelector<HTMLElement>(".nexa-input__native");
  }

  focus(): void {
    this.inner().focus();
  }
  writeValue(value: unknown): void {
    this.value.set((value as string | null) ?? "");
  }

  protected type(text: string): void {
    const { country } = this.state();
    if (!text.startsWith("+")) return this.update(settlePhone({ country, national: text }));
    const phone = parsePhone(text, "");
    const allowed = phone.country && (this.countries()?.includes(phone.country) ?? true);
    this.update(allowed ? phone : { country, national: text });
  }
  protected setCountry(country: string): void {
    const { national } = this.state();
    this.open.set(false);
    this.update({ country, national: national.startsWith("+") ? "" : national });
  }
  protected leave(): void {
    this.away.set(true);
    // The 0 in front is not dialled from abroad, and the code next to it shows.
    const state = this.state();
    if (!state.national.startsWith("+") && stripTrunk(state) !== state.national)
      this.state.set({ ...state, national: stripTrunk(state) });
  }
  private update(phone: PhoneNumber): void {
    const before = this.state();
    const value = toPhoneValue(phone);
    this.state.set({ ...phone, value });
    if (phone.country !== before.country) this.countryChange.emit(phone.country);
    if (value === before.value) return;
    this.value.set(value);
    this.onChange(value);
    this.checked.emit(this.problem());
  }
}
