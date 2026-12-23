import type { Api, ApiEntry, ApiTable } from "../../scripts/generate-api";
import json from "../generated/api.json";

const api = json as unknown as Api;

/** For props that mean the same everywhere and have no comment of their own in the code. */
const COMMON: Record<string, string> = {
  size: "How big it is.",
  variant: "The look.",
  color: "What it is about: a colour with a meaning.",
  type: "The native type of the element.",
  disabled: "Can't be used, and is skipped by the Tab key.",
  readOnly: "Can be focused and read, but not changed.",
  required: "Marks the field as required.",
  invalid: "Shows the error state and the error text.",
  loading: "Shows that it is busy.",
  label: "The visible label.",
  helperText: "Short help below the field.",
  errorText: "Shown in place of the helper text when the field is invalid.",
  fullWidth: "As wide as its container.",
  clearable: "Shows a button that empties the field.",
  name: "Name of the field in a form.",
  placeholder: "Shown while the field is empty.",
  value: "The value, when you control it yourself.",
  defaultValue: "The value to start with, when the component keeps it.",
  onValueChange: "Called with the new value.",
  checked: "Whether it is on, when you control it yourself.",
  defaultChecked: "Whether it is on at the start, when the component keeps it.",
  onCheckedChange: "Called with the new state.",
  open: "Whether it is open, when you control it yourself.",
  defaultOpen: "Open at the start, when the component keeps it.",
  onOpenChange: "Called when it opens or closes.",
  labels: "Texts, for translation.",
  locale: 'Language for dates and names, such as "nl-NL".',
  min: "The lowest value allowed.",
  max: "The highest value allowed.",
  rows: "Number of lines to show.",
  orientation: "Horizontal or vertical.",
  children: "The content.",
  ariaLabel: "Name for screen readers, when there is no visible label.",
  loadingText: "Shown while loading.",
  closeLabel: "Name of the close button for screen readers.",
  asChild: "Uses your own element in place of the default one.",
  labelPosition: "Which side of the control the label is on.",
  sortable: "Lets people sort by clicking a header.",
  resizable: "Lets people drag the line between two headers.",
  pinnable: "Lets people keep columns in view while scrolling sideways.",
  hideable: "Lets people hide columns.",
  groupable: "Lets people group the rows by a column.",
  pagination: "Divides the rows over pages.",
  selection: "Whether rows can be selected: none, one or several.",
  showColumns: "A button to choose the columns.",
  showDensity: "A menu for how roomy the rows are.",
  showExport: "A button that saves the rows as CSV.",
  pageSizeOptions: "Choices for the number of rows per page.",
  isRowSelectable: "Which rows can be selected.",
  getRowClassName: "Extra CSS class for a row.",
  align: "Which side the text is on.",
  maxWidth: "In px.",
  shape: "Round or square corners.",
};

const complete = (table: ApiTable): ApiTable => ({
  ...table,
  description: /^(React|Angular) wrapper/.test(table.description) ? "" : table.description,
  entries: table.entries.map((entry): ApiEntry => ({
    ...entry,
    description: entry.description || (COMMON[entry.name] ?? ""),
  })),
});

/** The table of one component or type. Fails the build when the name isn't in the kit, which catches typos. */
export function getApi(kind: keyof Api, name: string): ApiTable {
  const table = api[kind][name];
  // While you develop, a new component can be here before the kit is built with it. Don't lose the whole page for that.
  // eslint-disable-next-line turbo/no-undeclared-env-vars -- Vite fills this in, it isn't a real environment variable
  if (!table && import.meta.env.DEV)
    return {
      description: "This table is made when the docs start. Run `pnpm docs:dev` again to see it.",
      entries: [],
    };
  if (!table) throw new Error(`"${name}" is not an export of the kit (${kind}).`);
  return complete(table);
}
