import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import type { ChartPointInfo } from "@nexa-ui/core";
import * as samples from "./chart-samples";
import { NexaChartTooltip } from "./chart-view";
import {
  NexaActivityGauge,
  NexaAreaChart,
  NexaBarChart,
  NexaBoxPlot,
  NexaBubbleChart,
  NexaBulletChart,
  NexaCandlestickChart,
  NexaColumnChart,
  NexaDonutChart,
  NexaGauge,
  NexaHeatmap,
  NexaLineChart,
  NexaPieChart,
  NexaRadarChart,
  NexaScatterChart,
  NexaWaterfallChart,
} from "./charts";

type Args = { patterns: boolean; bordered: boolean };

const meta: Meta<Args> = {
  title: "Charts/All charts",
  args: { patterns: false, bordered: false },
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<Args>;

/** Everything on one page, to see what a theme does. */
export const Overview: Story = {
  render: (args) => ({
    props: { ...samples, ...args },
    moduleMetadata: {
      imports: [
        NexaActivityGauge,
        NexaAreaChart,
        NexaBarChart,
        NexaBoxPlot,
        NexaBubbleChart,
        NexaBulletChart,
        NexaCandlestickChart,
        NexaColumnChart,
        NexaDonutChart,
        NexaGauge,
        NexaHeatmap,
        NexaLineChart,
        NexaPieChart,
        NexaRadarChart,
        NexaScatterChart,
        NexaWaterfallChart,
      ],
    },
    template: `<div style="display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr))">
      <nexa-line-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Money per month" [data]="months" x="month" [series]="moneySeries" [format]="EUROS" />
      <nexa-column-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Visitors per day" [data]="visitors" x="day" [series]="visitorSeries" stack="stacked" />
      <nexa-area-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Visitors, as parts of the whole" [data]="visitors" x="day" [series]="visitorSeries" stack="percent" />
      <nexa-bar-chart showLabel [patterns]="patterns" [bordered]="bordered" label="What customers say" [data]="answers" x="question" [series]="answerSeries" stack="percent" />
      <nexa-pie-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Where visitors come from" [data]="traffic" />
      <nexa-donut-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Orders per country" [data]="countries" [maxSlices]="6" centerValue="1,271" centerLabel="Orders" />
      <nexa-gauge showLabel [patterns]="patterns" [bordered]="bordered" label="Page speed" [value]="72" [ranges]="scoreRanges" />
      <nexa-activity-gauge showLabel [patterns]="patterns" [bordered]="bordered" label="Activity today" [data]="activity" centerValue="78%" />
      <nexa-radar-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Skills" [data]="skills" x="skill" [series]="skillSeries" [max]="100" />
      <nexa-scatter-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Homes for sale" [data]="homes" [groups]="homeGroups" [format]="EUROS" trendLine />
      <nexa-bubble-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Companies" [data]="companies" [groups]="companyGroups" showLabels />
      <nexa-heatmap showLabel [patterns]="patterns" [bordered]="bordered" label="Busy hours" [data]="busyHours" />
      <nexa-waterfall-chart showLabel [patterns]="patterns" [bordered]="bordered" label="From income to profit" [data]="profitSteps" [format]="EUROS" />
      <nexa-candlestick-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Share price" [data]="prices" showVolume />
      <nexa-bullet-chart showLabel [patterns]="patterns" [bordered]="bordered" label="Goals this quarter" [data]="goals" />
      <nexa-box-plot showLabel [patterns]="patterns" [bordered]="bordered" label="Response times" [data]="responseTimes" />
    </div>`,
  }),
};

/** Your own content in the details, and something happens when you press a month (or Enter). */
export const YourOwnDetails: Story = {
  render: (args) => ({
    props: {
      ...args,
      months: samples.months,
      series: samples.moneySeries.slice(0, 2),
      EUROS: samples.EUROS,
      active: null,
      picked: null,
      left: ({ data }: ChartPointInfo) => {
        const { revenue, costs } = data as (typeof samples.months)[number];
        return Math.round((1 - costs / revenue) * 100);
      },
    },
    moduleMetadata: { imports: [NexaColumnChart, NexaChartTooltip] },
    template: `<nexa-column-chart label="Money per month" showLabel [patterns]="patterns" [bordered]="bordered"
        [data]="months" x="month" [series]="series" [format]="EUROS"
        (activeChange)="active = $event" (pointSelect)="picked = $event">
        <ng-template nexaChartTooltip let-point>
          <b>{{ point.title }}</b>
          <div>{{ left(point) }}% is left of the revenue</div>
        </ng-template>
      </nexa-column-chart>
      <p>You point at: <b>{{ active?.title ?? "nothing" }}</b>. You picked: <b>{{ picked?.title ?? "nothing yet" }}</b>.</p>`,
  }),
};
