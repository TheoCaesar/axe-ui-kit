import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { show } from "./finance-story";
import { NexaLoanCalculator } from "./loan-calculator";

const moduleMetadata = { imports: [NexaLoanCalculator] };
const meta: Meta = {
  title: "Finance/LoanCalculator",
  args: { currency: "EUR" },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
  render: show("nexa-loan-calculator", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** The table is at the bottom, per year or per month. */
export const Default: Story = {};
export const YouDecideTheRate: Story = {
  args: { fixedRate: true, value: { amount: 10_000, rate: 6.9, months: 48, type: "annuity" } },
};
export const Mortgage: Story = {
  args: {
    value: { amount: 320_000, rate: 3.8, months: 360, type: "annuity" },
    limits: { minAmount: 50_000, maxAmount: 800_000, amountStep: 5000, maxMonths: 360, maxRate: 8 },
  },
};
export const OnlyTheResult: Story = { args: { hideChart: true, hideSchedule: true } };
