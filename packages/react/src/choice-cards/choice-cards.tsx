import {
  CHOICE_CARDS_CLASS,
  CHOICE_CARD_CHECK_ICON_PATH,
  CHOICE_CARD_CLASS,
  blocksChoiceKey,
  cx,
  getColumnsTemplate,
  getChoiceCardsClassName,
  getNextChoices,
  isChoiceDisabled,
  toListboxValues,
  type ChoiceCardsOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { useListboxValues, type ListboxValueProps } from "../listbox/listbox";
import { PathIcon } from "../utils/icon";

interface ChoiceCardsContextValue {
  options: ChoiceCardsOptions;
  name: string;
  values: readonly string[];
  choose: (value: string) => void;
}
const ChoiceCardsContext = createContext<ChoiceCardsContextValue | null>(null);

export type ChoiceCardsProps = Omit<ChoiceCardsOptions, "multiple"> &
  ListboxValueProps &
  Omit<HTMLAttributes<HTMLFieldSetElement>, "defaultValue" | "onChange"> & {
    label?: ReactNode;
    helperText?: ReactNode;
    /** Shown instead of the helper text while `invalid` is true. */
    errorText?: ReactNode;
    /** Name for forms. */
    name?: string;
    ref?: Ref<HTMLFieldSetElement>;
  };

/**
 * Choose one thing, or more with `multiple`, each with room for a picture and a text.
 *
 *   <ChoiceCards label="Plan" defaultValue="team">
 *     <ChoiceCard value="solo" title="Solo" description="For one person" end="€ 9" />
 *     <ChoiceCard value="team" title="Team" description="Up to 10 people" end="€ 29" />
 *   </ChoiceCards>
 */
export function ChoiceCards({
  variant,
  size,
  color,
  mark,
  layout,
  columns,
  bordered,
  multiple,
  max,
  disabled,
  readOnly,
  required,
  invalid,
  value,
  defaultValue,
  onValueChange,
  label,
  helperText,
  errorText,
  name,
  className,
  style,
  children,
  "aria-describedby": describedBy,
  ...rest
}: ChoiceCardsProps) {
  const options: ChoiceCardsOptions = {
    variant,
    size,
    color,
    mark,
    layout,
    columns,
    bordered,
    multiple,
    max,
    disabled,
    readOnly,
    required,
    invalid,
  };
  const [values, setValues] = useListboxValues({
    multiple,
    value,
    defaultValue,
    onValueChange,
  } as ListboxValueProps);
  const id = useId();
  const showError = !!invalid && errorText != null;
  const context: ChoiceCardsContextValue = {
    options,
    name: name ?? id,
    values,
    choose: (one) => {
      const next = getNextChoices(values, one, { multiple, max });
      if (next !== values) setValues(toListboxValues(next));
    },
  };
  return (
    <fieldset
      role={multiple ? "group" : "radiogroup"}
      {...rest}
      aria-describedby={cx((showError || helperText != null) && `${id}-text`, describedBy) || undefined}
      aria-invalid={invalid && !multiple ? true : undefined}
      aria-required={required && !multiple ? true : undefined}
      aria-readonly={readOnly && !multiple ? true : undefined}
      className={cx(getChoiceCardsClassName(options), className)}
      style={
        {
          "--nexa-choice-columns": getColumnsTemplate(columns),
          ...style,
        } as CSSProperties
      }
    >
      {label != null && (
        <legend className={`${CHOICE_CARDS_CLASS}__label`}>
          {label}
          {required && (
            <span className={`${CHOICE_CARDS_CLASS}__required`} aria-hidden="true">
              *
            </span>
          )}
        </legend>
      )}
      <div className={`${CHOICE_CARDS_CLASS}__items`}>
        <ChoiceCardsContext value={context}>{children}</ChoiceCardsContext>
      </div>
      {(showError || helperText != null) && (
        <p className={`${CHOICE_CARDS_CLASS}__${showError ? "error" : "helper"}`} id={`${id}-text`}>
          {showError ? errorText : helperText}
        </p>
      )}
    </fieldset>
  );
}

export interface ChoiceCardProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "checked" | "defaultChecked" | "name" | "title" | "size"
> {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  /** An icon, logo or picture. */
  media?: ReactNode;
  /** At the end, such as a price or a Badge. */
  end?: ReactNode;
  /** More below the description. */
  children?: ReactNode;
  className?: string;
  ref?: Ref<HTMLInputElement>;
}

/** One card in ChoiceCards. `ref` and native props go to the real radio button or checkbox. */
export function ChoiceCard({
  value,
  title,
  description,
  media,
  end,
  children,
  disabled = false,
  className,
  onChange,
  onKeyDown,
  onClick,
  ...rest
}: ChoiceCardProps) {
  const group = useContext(ChoiceCardsContext);
  if (!group) throw new Error("<ChoiceCard> must be used inside <ChoiceCards>.");
  const { options, values } = group;
  const id = useId();
  const checked = values.includes(value);
  const off = isChoiceDisabled(values, value, options, disabled);
  return (
    <label
      className={cx(CHOICE_CARD_CLASS, className)}
      data-checked={checked ? "" : undefined}
      data-disabled={off ? "" : undefined}
    >
      <input
        {...rest}
        type={options.multiple ? "checkbox" : "radio"}
        className={`${CHOICE_CARD_CLASS}__input`}
        name={group.name}
        value={value}
        checked={checked}
        disabled={off}
        required={options.required && !options.multiple}
        aria-labelledby={`${id}-title`}
        aria-describedby={cx(description != null && `${id}-text`, end != null && `${id}-end`) || undefined}
        aria-invalid={(options.multiple && options.invalid) || undefined}
        aria-readonly={(options.multiple && options.readOnly) || undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (blocksChoiceKey(event.key, options)) event.preventDefault();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (options.readOnly) event.preventDefault();
        }}
        onChange={(event) => {
          onChange?.(event);
          if (!options.readOnly) group.choose(value);
        }}
      />
      <span
        className={cx(`${CHOICE_CARD_CLASS}__mark`, options.multiple && `${CHOICE_CARD_CLASS}__mark--check`)}
        aria-hidden="true"
      >
        {options.multiple && <PathIcon d={CHOICE_CARD_CHECK_ICON_PATH} />}
      </span>
      {media != null && (
        <span className={`${CHOICE_CARD_CLASS}__media`} aria-hidden="true">
          {media}
        </span>
      )}
      <span className={`${CHOICE_CARD_CLASS}__text`}>
        <span className={`${CHOICE_CARD_CLASS}__title`} id={`${id}-title`}>
          {title}
        </span>
        {description != null && (
          <span className={`${CHOICE_CARD_CLASS}__description`} id={`${id}-text`}>
            {description}
          </span>
        )}
        {children}
      </span>
      {end != null && (
        <span className={`${CHOICE_CARD_CLASS}__end`} id={`${id}-end`}>
          {end}
        </span>
      )}
    </label>
  );
}
