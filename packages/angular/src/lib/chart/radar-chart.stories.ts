import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { RADAR_CHART_GRIDS, type RadarChartOptions } from "@nexa-ui/core";
import { CHART_ARGS, CHART_ARG_TYPES, skillSeries, skills, type ChartStoryArgs } from "./chart-samples";
import { NexaRadarChart } from "./charts";

type Args = RadarChartOptions & ChartStoryArgs;

const meta: Meta<Args> = {
  title: "Charts/Radar chart",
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
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaRadarChart] },
    template: `<nexa-radar-chart [label]="label" [height]="height" [legend]="legend" [patterns]="patterns" [tooltip]="tooltip" [bordered]="bordered" [showLabel]="showLabel" [tableButton]="tableButton" [data]="data" [x]="x" [series]="series" [grid]="grid" [dots]="dots" [filled]="filled" [max]="max" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Circles: Story = { args: { grid: "circle", filled: false } };
export const Patterns: Story = { args: { patterns: true } };
