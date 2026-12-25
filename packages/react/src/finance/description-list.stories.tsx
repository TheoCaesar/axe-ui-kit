import { DESCRIPTION_LIST_LAYOUTS, DESCRIPTION_LIST_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton } from "../copy-button/copy-button";
import { DescriptionItem, DescriptionList } from "./description-list";

const meta = {
  title: "Finance/DescriptionList",
  component: DescriptionList,
  args: { divided: true },
  argTypes: {
    layout: { control: "select", options: DESCRIPTION_LIST_LAYOUTS },
    size: { control: "select", options: DESCRIPTION_LIST_SIZES },
    columns: { control: "select", options: [1, 2, 3] },
    variant: { control: "select", options: ["none", "filled", "elevated", "plain"] },
  },
  parameters: { layout: "padded" },
  render: (args) => (
    <DescriptionList {...args}>
      <DescriptionItem label="To" hint="GB29 NWBK 6016 1331 9268 19">
        Ada Lovelace
      </DescriptionItem>
      <DescriptionItem label="Amount">€250.00</DescriptionItem>
      <DescriptionItem label="Date">24 December 2026</DescriptionItem>
      <DescriptionItem
        label="Reference"
        action={<CopyButton size="sm" variant="ghost" iconOnly value="INV-2026-118" />}
      >
        INV-2026-118
      </DescriptionItem>
    </DescriptionList>
  ),
} satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Side: Story = { args: { layout: "side" } };
export const StackedInColumns: Story = { args: { layout: "stacked", columns: 2, divided: false } };
export const Striped: Story = { args: { striped: true, divided: false } };
export const InItsOwnBox: Story = { args: { variant: "filled" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
