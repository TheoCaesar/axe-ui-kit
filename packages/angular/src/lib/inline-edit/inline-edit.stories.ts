import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { INLINE_EDIT_SIZES, type InlineEditSize } from "@nexa-ui/core";
import { NexaInlineEdit } from "./inline-edit";

type Args = {
  label: string;
  value: string;
  placeholder: string;
  size: InlineEditSize;
  multiline: boolean;
  buttons: boolean;
  saveOnBlur: boolean;
  disabled: boolean;
  fullWidth: boolean;
  validate: ((value: string) => string | null) | undefined;
};
const meta: Meta<Args> = {
  title: "Components/Inline edit",
  args: {
    label: "Project name",
    value: "Summer campaign",
    placeholder: "No name yet",
    size: "md",
    multiline: false,
    buttons: true,
    saveOnBlur: true,
    disabled: false,
    fullWidth: false,
    validate: undefined,
  },
  argTypes: { size: { control: "inline-radio", options: INLINE_EDIT_SIZES } },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaInlineEdit] },
    template: `<nexa-inline-edit [style.width.px]="fullWidth ? 360 : null" [label]="label" [(value)]="value" [placeholder]="placeholder" [size]="size"
      [multiline]="multiline" [buttons]="buttons" [saveOnBlur]="saveOnBlur" [disabled]="disabled"
      [fullWidth]="fullWidth" [validate]="validate" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Press the text. Enter saves, Escape cancels. */
export const Default: Story = {};
export const ATitle: Story = { args: { size: "lg" } };
/** Enter starts a new line, and Ctrl+Enter saves. */
export const SeveralLines: Story = {
  args: {
    label: "Description",
    multiline: true,
    fullWidth: true,
    value: "Posters for the station.\nReady in June.",
  },
};
/** Empty the field and press Enter. */
export const WithACheck: Story = {
  args: { validate: (value) => (value.trim() ? null : "Give the project a name") },
};
export const Empty: Story = { args: { value: "" } };
