import {
  DATA_TABLE_ICON_PATHS,
  getFilterOptions,
  isFilterEmpty,
  type DataTableColumn,
  type DataTableFilterValue,
  type DataTableLabels,
  type DataTableRange,
} from "@nexa-ui/core";
import { useId } from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { DatePicker } from "../date-picker/date-picker";
import { Input } from "../input/input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/popover";
import { Select } from "../select/select";
import { PathIcon } from "../utils/icon";

export interface DataTableFilterProps<T> {
  column: DataTableColumn<T>;
  value: DataTableFilterValue | undefined;
  onChange: (value: DataTableFilterValue | undefined) => void;
  data: readonly T[];
  labels: DataTableLabels;
  locale?: string;
}

/** The field(s) of one filter. `compact`: in the filter row, where there is little room. */
export function DataTableFilterField<T>({
  column,
  value,
  onChange,
  data,
  labels,
  locale,
  compact = false,
}: DataTableFilterProps<T> & { compact?: boolean }) {
  const name = labels.filter(column.header);

  if (column.filter === "select") {
    const options = getFilterOptions(column, data);
    const chosen = Array.isArray(value) ? (value as readonly string[]) : [];
    if (compact)
      return (
        <Select
          aria-label={name}
          size="sm"
          fullWidth
          multiple
          clearable
          clearLabel={labels.clearFilter}
          maxShown={1}
          matchTriggerWidth={false}
          placeholder={labels.filterAny}
          emptyText={labels.noResults}
          options={options}
          value={chosen}
          onValueChange={onChange}
        />
      );
    return (
      <fieldset className="nexa-data-table__options" aria-label={name}>
        {options.map((option) => (
          <Checkbox
            key={option.value}
            size="sm"
            checked={chosen.includes(option.value)}
            onCheckedChange={(checked) =>
              onChange(checked ? [...chosen, option.value] : chosen.filter((one) => one !== option.value))
            }
          >
            {option.label}
          </Checkbox>
        ))}
      </fieldset>
    );
  }

  if (column.filter === "number" || column.filter === "date") {
    const range = (typeof value === "object" && !Array.isArray(value) ? value : {}) as DataTableRange;
    const date = column.filter === "date";
    const field = (end: "min" | "max") => {
      const label = date
        ? end === "min"
          ? labels.filterFrom
          : labels.filterTo
        : end === "min"
          ? labels.filterMin
          : labels.filterMax;
      const change = (next: string | null) => onChange({ ...range, [end]: next || undefined });
      const shared = {
        size: "sm" as const,
        fullWidth: true,
        ...(compact ? { "aria-label": `${name}: ${label}`, placeholder: label } : { label }),
      };
      return date ? (
        <DatePicker
          {...shared}
          clearable
          locale={locale}
          labels={labels.datePicker}
          calendarLabels={labels.calendar}
          value={(range[end] as string | undefined) ?? null}
          onValueChange={change}
        />
      ) : (
        <Input {...shared} type="number" value={String(range[end] ?? "")} onValueChange={change} />
      );
    };
    return (
      <div className="nexa-data-table__range" role="group" aria-label={name}>
        {field("min")}
        {field("max")}
      </div>
    );
  }

  return (
    <Input
      aria-label={name}
      size="sm"
      fullWidth
      clearable
      clearLabel={labels.clearFilter}
      value={typeof value === "string" ? value : ""}
      onValueChange={onChange}
    />
  );
}

/** The button in the header that opens the filter. */
export function DataTableFilterButton<T>(props: DataTableFilterProps<T>) {
  const { column, value, onChange, labels } = props;
  const active = !isFilterEmpty(value);
  const id = useId();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          className="nexa-data-table__icon-button"
          aria-label={labels.filter(column.header)}
          data-active={active ? "" : undefined}
          data-no-drag=""
        >
          <PathIcon d={DATA_TABLE_ICON_PATHS.filter} />
        </button>
      </PopoverTrigger>
      <PopoverContent size="sm" placement="bottom-start" aria-label={labels.filter(column.header)}>
        <div className="nexa-data-table__filter">
          <DataTableFilterField {...props} />
          <Button size="sm" variant="ghost" disabled={!active} onClick={() => onChange(undefined)}>
            {labels.clearFilter}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
