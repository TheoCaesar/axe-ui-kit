import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { DESCRIPTION_LIST_LAYOUTS, DESCRIPTION_LIST_SIZES } from "@nexa-ui/core";
import { NexaCopyButton } from "../copy-button/copy-button";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { bind } from "./finance-story";

const moduleMetadata = { imports: [...NEXA_DESCRIPTION_LIST, NexaCopyButton] };
const meta: Meta = {
  title: "Finance/DescriptionList",
  args: { divided: true },
  argTypes: {
    layout: { control: "select", options: DESCRIPTION_LIST_LAYOUTS },
    size: { control: "select", options: DESCRIPTION_LIST_SIZES },
    columns: { control: "select", options: [1, 2, 3] },
    variant: { control: "select", options: ["none", "filled", "elevated", "plain"] },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<dl nexaDescriptionList ${bind(args)}>
      <div nexaDescriptionItem label="To" hint="GB29 NWBK 6016 1331 9268 19">Ada Lovelace</div>
      <div nexaDescriptionItem label="Amount">€250.00</div>
      <div nexaDescriptionItem label="Date">24 December 2026</div>
      <div nexaDescriptionItem label="Reference">INV-2026-118
        <button nexaCopyButton nexaDescriptionAction size="sm" variant="ghost" iconOnly copyValue="INV-2026-118"></button>
      </div>
    </dl>`,
  }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Side: Story = { args: { layout: "side" } };
export const StackedInColumns: Story = { args: { layout: "stacked", columns: 2, divided: false } };
export const Striped: Story = { args: { striped: true, divided: false } };
export const InItsOwnBox: Story = { args: { variant: "filled" } };
export const Bordered: Story = { args: { variant: "plain", bordered: true } };
