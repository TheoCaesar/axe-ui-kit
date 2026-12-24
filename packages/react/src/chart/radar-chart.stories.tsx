import type { Meta, StoryObj } from "@storybook/react-vite";
import { RADAR_CHART_GRIDS } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, skillSeries, skills } from "./chart-samples";
import { RadarChart } from "./charts";

const meta = {
  title: "Charts/Radar chart",
  component: RadarChart,
  args: {
    ...CHART_ARGS,
    label: "Skills",
    data: skills,
    x: "skill",
    series: skillSeries,
    grid: "polygon",
    dots: true,
    filled: true,
    max: 100,
    height: 340,
  },
  argTypes: { ...CHART_ARG_TYPES, grid: { control: "select", options: RADAR_CHART_GRIDS } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof RadarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Circles: Story = { args: { grid: "circle", filled: false } };
export const Patterns: Story = { args: { patterns: true } };
