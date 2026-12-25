import { FINANCE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoanCalculator } from "./loan-calculator";

const meta = {
  title: "Finance/LoanCalculator",
  component: LoanCalculator,
  args: { currency: "EUR" },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof LoanCalculator>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The table is at the bottom, per year or per month. */
export const Default: Story = {};
export const YouDecideTheRate: Story = {
  args: { fixedRate: true, defaultValue: { amount: 10_000, rate: 6.9, months: 48, type: "annuity" } },
};
export const Mortgage: Story = {
  args: {
    defaultValue: { amount: 320_000, rate: 3.8, months: 360, type: "annuity" },
    limits: { minAmount: 50_000, maxAmount: 800_000, amountStep: 5000, maxMonths: 360, maxRate: 8 },
  },
};
export const OnlyTheResult: Story = { args: { hideChart: true, hideSchedule: true } };
