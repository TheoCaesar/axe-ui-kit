import { CASCADE_EXPAND_ON, CASCADE_LAYOUTS, INPUT_SIZES, INPUT_VARIANTS } from "@nexa-ui/core";
import type { CascadeOption } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CascadingSelect } from "./cascading-select";

const PLACES: CascadeOption[] = [
  {
    value: "nl",
    label: "Netherlands",
    children: [
      {
        value: "nh",
        label: "North Holland",
        children: [
          { value: "ams", label: "Amsterdam" },
          { value: "haa", label: "Haarlem" },
        ],
      },
      { value: "ut", label: "Utrecht", children: [{ value: "utr", label: "Utrecht city" }] },
    ],
  },
  {
    value: "be",
    label: "Belgium",
    children: [
      { value: "gnt", label: "Ghent" },
      { value: "bru", label: "Brussels", disabled: true },
    ],
  },
];

const meta = {
  title: "Components/CascadingSelect",
  component: CascadingSelect,
  args: {
    label: "Place",
    options: PLACES,
    size: "md",
    variant: "outline",
    layout: "auto",
    expandOn: "click",
    searchable: false,
    clearable: true,
    anyLevel: false,
    lastOnly: false,
    disabled: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: INPUT_SIZES },
    variant: { control: "select", options: INPUT_VARIANTS },
    layout: { control: "inline-radio", options: CASCADE_LAYOUTS },
    expandOn: { control: "inline-radio", options: CASCADE_EXPAND_ON },
  },
  render: (args) => (
    <div style={{ width: 320, maxWidth: "100%" }}>
      <CascadingSelect fullWidth {...args} />
    </div>
  ),
} satisfies Meta<typeof CascadingSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAValue: Story = { args: { defaultValue: ["nl", "nh", "ams"] } };
/** Type "haar": it looks through all steps. */
export const Search: Story = { args: { searchable: true } };
/** This is how it looks on a phone. */
export const OneStepAtATime: Story = { args: { layout: "drill" } };
/** Press "Netherlands" twice to choose the whole country. */
export const AnyStepCanBeChosen: Story = { args: { anyLevel: true } };
/** The next step comes from a server, one second later. */
export const LoadsTheNextStep: Story = {
  args: {
    options: [
      { value: "a", label: "Team A", hasChildren: true },
      { value: "b", label: "Team B", hasChildren: true },
    ],
    loadChildren: (option) =>
      new Promise((resolve) =>
        setTimeout(
          () => resolve(["Ann", "Bob"].map((name) => ({ value: name, label: `${name} (${option.label})` }))),
          1000,
        ),
      ),
  },
};
