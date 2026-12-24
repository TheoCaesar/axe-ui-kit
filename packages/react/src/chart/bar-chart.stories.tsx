import type { Meta, StoryObj } from "@storybook/react-vite";
import { CHART_STACKS } from "@nexa-ui/core";
import {
  CHART_ARGS,
  CHART_ARG_TYPES,
  EUROS,
  answerSeries,
  answers,
  languages,
  moneySeries,
  months,
} from "./chart-samples";
import { BarChart } from "./charts";

const meta = {
  title: "Charts/Bar chart",
  component: BarChart,
  args: {
    ...CHART_ARGS,
    label: "Most used languages",
    data: languages,
    x: "name",
    series: [{ key: "share", label: "Developers" }],
    stack: "none",
    showValues: true,
    grid: true,
    format: { style: "unit", unit: "percent" },
  },
  argTypes: { ...CHART_ARG_TYPES, stack: { control: "select", options: CHART_STACKS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof BarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Lying down, so there is room for long names. */
export const Default: Story = {};
/** Parts of 100%, with colours that have a meaning. */
export const Answers: Story = {
  args: {
    label: "What customers say",
    data: answers,
    x: "question",
    series: answerSeries,
    stack: "percent",
    format: undefined,
  },
};
export const Grouped: Story = {
  args: {
    label: "Money per month",
    data: months.slice(0, 4),
    x: "month",
    series: moneySeries.slice(0, 2),
    format: EUROS,
    height: 320,
  },
};
