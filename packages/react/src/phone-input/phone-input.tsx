import {
  LISTBOX_CHEVRON_ICON_PATH,
  PHONE_CLASS,
  PHONE_LABELS,
  cleanPhoneInput,
  cx,
  formatPhoneNational,
  getCountryName,
  getPhoneCode,
  getPhoneCountries,
  getPhoneProblem,
  getOptionId,
  getOptionAttributes,
  getNextOptionIndex,
  getListboxId,
  parsePhone,
  resolveOptions,
  scrollOptionIntoView,
  searchPhoneCountries,
  settlePhone,
  stripTrunk,
  toPhoneValue,
  type PhoneLabels,
  type PhoneNumber,
  type PhoneProblem,
} from "@nexa-ui/core";
import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Flag } from "../finance/flag";
import { FormattedInput, type FormattedInputProps } from "../finance/formatted-input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";

export interface PhoneInputProps extends Omit<
  FormattedInputProps,
  "clean" | "format" | "type" | "value" | "defaultValue" | "onValueChange" | "prefix" | "name"
> {
  /** Controlled value: the international number without spaces, "+31612345678". */
  value?: string;
  defaultValue?: string;
  /** `problem` is null when the number can be right. */
  onValueChange?: (value: string, problem: PhoneProblem | null) => void;
  /** ISO code of the country it starts with, such as "NL". */
  defaultCountry?: string;
  onCountryChange?: (country: string) => void;
  /** Only these countries, as ISO codes. */
  countries?: readonly string[];
  /** These come first in the list. */
  preferred?: readonly string[];
  /** Language of the names of countries, e.g. "nl-NL". */
  locale?: string;
  labels?: Partial<PhoneLabels>;
  /** For forms. It sends the international number. */
  name?: string;
}

/**
 * A phone number with its country. People can type it the way they know it; the value is always "+31612345678".
 *
 *   <PhoneInput label="Phone" defaultCountry="NL" onValueChange={setPhone} />
 */
export function PhoneInput({
  value,
  defaultValue = "",
  onValueChange,
  defaultCountry = "US",
  onCountryChange,
  countries,
  preferred,
  locale,
  labels,
  name,
  invalid,
  errorText,
  className,
  size,
  disabled,
  readOnly,
  onBlur,
  onFocus,
  ref,
  ...rest
}: PhoneInputProps) {
  const texts = resolveOptions(PHONE_LABELS, labels);
  const [state, setState] = useState<PhoneNumber & { value: string }>(() => {
    const start = value ?? defaultValue;
    return { ...parsePhone(start, defaultCountry), value: start };
  });
  // A new value from outside. What is typed stays as it is typed.
  if (value !== undefined && value !== state.value) setState({ ...parsePhone(value, state.country), value });

  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const merged = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const getProblem = (phone: PhoneNumber, next: string) =>
    phone.national && !next ? "short" : getPhoneProblem(next, phone.country);
  const update = (phone: PhoneNumber) => {
    const next = toPhoneValue(phone);
    setState({ ...phone, value: next });
    if (phone.country !== state.country) onCountryChange?.(phone.country);
    if (next !== state.value) onValueChange?.(next, getProblem(phone, next));
  };
  const type = (text: string) => {
    if (!text.startsWith("+")) return update(settlePhone({ country: state.country, national: text }));
    const phone = parsePhone(text, "");
    const allowed = phone.country && (!countries || countries.includes(phone.country));
    update(allowed ? phone : { country: state.country, national: text });
  };

  const problem = getProblem(state, state.value);
  // Not while somebody is still typing: every number is too short at first.
  const error = away && problem ? texts[problem] : null;
  const countryName = getCountryName(state.country, locale);
  return (
    <>
      <FormattedInput
        autoComplete="tel"
        inputMode="tel"
        {...rest}
        type="tel"
        ref={merged}
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        className={cx(PHONE_CLASS, className)}
        clean={(text) => cleanPhoneInput(text, state.country)}
        format={(national) => formatPhoneNational(national, state.country)}
        value={state.national}
        onValueChange={type}
        invalid={invalid || !!error}
        errorText={error ?? errorText}
        onFocus={(event) => {
          setAway(false);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setAway(true);
          // The 0 in front is not dialled from abroad, and the code next to it shows.
          if (!state.national.startsWith("+") && stripTrunk(state) !== state.national)
            setState({ ...state, national: stripTrunk(state) });
          onBlur?.(event);
        }}
        prefix={
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="nexa-phone__country"
                aria-label={`${texts.country(countryName)} +${getPhoneCode(state.country)}`}
                disabled={disabled || readOnly}
              >
                <Flag country={state.country} />
                <bdi className="nexa-phone__code">+{getPhoneCode(state.country)}</bdi>
                <PathIcon d={LISTBOX_CHEVRON_ICON_PATH} />
              </button>
            </PopoverTrigger>
            <PopoverContent
              className="nexa-phone__panel"
              placement="bottom-start"
              offset={4}
              aria-label={texts.search}
              finalFocus={inputRef}
            >
              <CountryList
                country={state.country}
                countries={countries}
                preferred={preferred}
                locale={locale}
                labels={texts}
                onChoose={(country) => {
                  setOpen(false);
                  update({ country, national: state.national.startsWith("+") ? "" : state.national });
                }}
              />
            </PopoverContent>
          </Popover>
        }
      />
      {name && <input type="hidden" name={name} value={state.value} disabled={disabled} />}
    </>
  );
}

/** The list in the popover. Focus stays in the search field. */
function CountryList({
  country,
  countries,
  preferred,
  locale,
  labels,
  onChoose,
}: Pick<PhoneInputProps, "countries" | "preferred" | "locale"> & {
  country: string;
  labels: PhoneLabels;
  onChoose: (country: string) => void;
}) {
  const baseId = useId();
  const [query, setQuery] = useState("");
  const all = useMemo(() => getPhoneCountries(countries, locale, preferred), [countries, locale, preferred]);
  const options = useMemo(() => searchPhoneCountries(all, query), [all, query]);
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(
      0,
      all.findIndex((one) => one.value === country),
    ),
  );
  const listRef = useRef<HTMLDivElement>(null);
  const byPointer = useRef(false);
  useLayoutEffect(() => {
    const option = document.getElementById(getOptionId(baseId, activeIndex));
    if (option && listRef.current && !byPointer.current) scrollOptionIntoView(listRef.current, option);
    byPointer.current = false;
  }, [baseId, activeIndex, options]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) onChoose(option.value);
      return;
    }
    const move = event.key === "ArrowDown" ? "next" : event.key === "ArrowUp" ? "prev" : null;
    if (!move) return;
    event.preventDefault();
    setActiveIndex(getNextOptionIndex(options, activeIndex, move));
  };
  return (
    <>
      <input
        type="text"
        className="nexa-phone__search"
        data-autofocus=""
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={getListboxId(baseId)}
        aria-activedescendant={options.length ? getOptionId(baseId, activeIndex) : undefined}
        aria-label={labels.search}
        placeholder={labels.search}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />
      <div
        className="nexa-phone__list"
        role="listbox"
        id={getListboxId(baseId)}
        aria-label={labels.search}
        ref={listRef}
        // Focus stays in the search field.
        onMouseDown={(event) => event.preventDefault()}
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            {...getOptionAttributes(baseId, index, {
              selected: option.value === country,
              active: index === activeIndex,
            })}
            className="nexa-listbox__option"
            onPointerMove={(event) => {
              if ((event.movementX === 0 && event.movementY === 0) || index === activeIndex) return;
              byPointer.current = true;
              setActiveIndex(index);
            }}
            onClick={() => onChoose(option.value)}
          >
            <Flag country={option.value} />
            <span className="nexa-listbox__option-text">{option.label}</span>
            <bdi className="nexa-phone__option-code">+{option.code}</bdi>
          </div>
        ))}
      </div>
      <div className="nexa-listbox__status" role="status">
        {options.length === 0 ? labels.noResults : null}
      </div>
    </>
  );
}
