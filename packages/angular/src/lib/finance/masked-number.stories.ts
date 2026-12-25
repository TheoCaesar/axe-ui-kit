import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { IBAN, TEST_CARD } from "./finance-samples";
import { show } from "./finance-story";
import { NexaMaskedNumber } from "./masked-number";

const moduleMetadata = { imports: [NexaMaskedNumber] };
const meta: Meta = {
  title: "Finance/MaskedNumber",
  args: { value: IBAN, copyable: true },
  render: show("nexa-masked-number", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const HidesAgainAfterFiveSeconds: Story = { args: { hideAfter: 5000 } };
export const CardNumber: Story = { args: { value: TEST_CARD } };
export const OnlyTheDots: Story = { args: { hideToggle: true, copyable: false } };
export const Bordered: Story = { args: { bordered: true } };
