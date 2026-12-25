import type { Meta, StoryObj } from "@storybook/react-vite";
import { IBAN, TEST_CARD } from "./finance-samples";
import { MaskedNumber } from "./masked-number";

const meta = {
  title: "Finance/MaskedNumber",
  component: MaskedNumber,
  args: { value: IBAN, copyable: true },
} satisfies Meta<typeof MaskedNumber>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const HidesAgainAfterFiveSeconds: Story = { args: { hideAfter: 5000 } };
export const CardNumber: Story = { args: { value: TEST_CARD } };
export const OnlyTheDots: Story = { args: { hideToggle: true, copyable: false } };
export const Bordered: Story = { args: { bordered: true } };
