import type { ChartPickedColors, ChartPointInfo } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  EUROS,
  months,
  moneySeries,
  visitors,
  visitorSeries,
  answers,
  answerSeries,
  traffic,
  countries,
  scoreRanges,
  activity,
  skills,
  skillSeries,
  homes,
  homeGroups,
  companies,
  companyGroups,
  busyHours,
  profitSteps,
  prices,
  goals,
  responseTimes,
  changePerMonth,
  changeSeries,
  bestMonth,
} from "./chart-samples";
import {
  ActivityGauge,
  AreaChart,
  BarChart,
  BoxPlot,
  BubbleChart,
  BulletChart,
  CandlestickChart,
  ColumnChart,
  DonutChart,
  Gauge,
  Heatmap,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  WaterfallChart,
} from "./charts";

type Args = { patterns: boolean; bordered: boolean };

const meta = {
  title: "Charts/All charts",
  args: { patterns: false, bordered: false },
  parameters: { layout: "padded" },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

/** Everything on one page, to see what a theme does. */
export const Overview: Story = {
  render: ({ patterns, bordered }) => {
    const shared = { patterns, bordered, showLabel: true };
    return (
      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
        }}
      >
        <LineChart
          {...shared}
          label="Money per month"
          data={months}
          x="month"
          series={moneySeries}
          format={EUROS}
        />
        <ColumnChart
          {...shared}
          label="Visitors per day"
          data={visitors}
          x="day"
          series={visitorSeries}
          stack="stacked"
        />
        <AreaChart
          {...shared}
          label="Visitors, as parts of the whole"
          data={visitors}
          x="day"
          series={visitorSeries}
          stack="percent"
        />
        <BarChart
          {...shared}
          label="What customers say"
          data={answers}
          x="question"
          series={answerSeries}
          stack="percent"
        />
        <PieChart {...shared} label="Where visitors come from" data={traffic} />
        <DonutChart
          {...shared}
          label="Orders per country"
          data={countries}
          maxSlices={6}
          centerValue="1,271"
          centerLabel="Orders"
        />
        <Gauge {...shared} label="Page speed" value={72} ranges={scoreRanges} />
        <ActivityGauge {...shared} label="Activity today" data={activity} centerValue="78%" />
        <RadarChart {...shared} label="Skills" data={skills} x="skill" series={skillSeries} max={100} />
        <ScatterChart
          {...shared}
          label="Homes for sale"
          data={homes}
          groups={homeGroups}
          format={EUROS}
          trendLine
        />
        <BubbleChart {...shared} label="Companies" data={companies} groups={companyGroups} showLabels />
        <Heatmap {...shared} label="Busy hours" data={busyHours} />
        <WaterfallChart {...shared} label="From income to profit" data={profitSteps} format={EUROS} />
        <CandlestickChart {...shared} label="Share price" data={prices} showVolume />
        <BulletChart {...shared} label="Goals this quarter" data={goals} />
        <BoxPlot {...shared} label="Response times" data={responseTimes} />
      </div>
    );
  },
};

function DetailsDemo(shared: Args) {
  const [active, setActive] = useState<ChartPointInfo | null>(null);
  const [picked, setPicked] = useState<ChartPointInfo | null>(null);
  return (
    <>
      <ColumnChart
        {...shared}
        label="Money per month"
        showLabel
        data={months}
        x="month"
        series={moneySeries.slice(0, 2)}
        format={EUROS}
        onActiveChange={setActive}
        onPointSelect={setPicked}
        renderTooltip={(point) => {
          const { revenue, costs } = point.data as (typeof months)[number];
          return (
            <>
              <b>{point.title}</b>
              <div>{Math.round((1 - costs / revenue) * 100)}% is left of the revenue</div>
            </>
          );
        }}
      />
      <p>
        You point at: <b>{active?.title ?? "nothing"}</b>. You picked: <b>{picked?.title ?? "nothing yet"}</b>
        .
      </p>
    </>
  );
}
/** Your own content in the details, and something happens when you press a month (or Enter). */
export const YourOwnDetails: Story = { render: (args) => <DetailsDemo {...args} /> };

const grid = {
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
};
const violet = ["#7c3aed", "#db2777", "#f59e0b", "#0891b2"];

/** `colors` for a whole chart. A very light or dark colour is moved a little, so it stays visible in both themes. */
export const OwnColours: Story = {
  render: (args) => (
    <div style={grid}>
      <LineChart
        {...args}
        showLabel
        label="Money per month"
        data={months}
        x="month"
        series={moneySeries}
        format={EUROS}
        colors={violet}
      />
      <DonutChart {...args} showLabel label="Where visitors come from" data={traffic} colors={violet} />
      <Heatmap
        {...args}
        showLabel
        label="Busy hours"
        data={busyHours}
        colors={["#fde68a", "#f97316", "#7f1d1d"]}
      />
      <CandlestickChart
        {...args}
        showLabel
        label="Share price"
        data={prices}
        colors={["#0891b2", "#f59e0b"]}
      />
    </div>
  ),
};

/** `colorBy` looks at each value: red below zero, or one month that stands out. */
export const ColourByValue: Story = {
  render: (args) => (
    <div style={grid}>
      <ColumnChart
        {...args}
        showLabel
        label="Growth per month"
        data={changePerMonth}
        x="month"
        series={changeSeries}
        showValues
      />
      <ColumnChart
        {...args}
        showLabel
        label="August was the best month"
        data={months}
        x="month"
        series={bestMonth}
        format={EUROS}
      />
    </div>
  ),
};

function PeopleChooseDemo(args: Args) {
  const [colors, setColors] = useState<ChartPickedColors>({});
  const shared = {
    ...args,
    showLabel: true,
    colorMenu: true,
    pickedColors: colors,
    onPickedColorsChange: setColors,
  };
  return (
    <>
      <div style={grid}>
        <LineChart
          {...shared}
          label="Money per month"
          data={months}
          x="month"
          series={moneySeries}
          format={EUROS}
        />
        <ColumnChart
          {...shared}
          label="The same colours here"
          data={months}
          x="month"
          series={moneySeries}
          format={EUROS}
        />
        <DonutChart {...shared} label="Where visitors come from" data={traffic} />
        <Heatmap {...shared} label="Busy hours" data={busyHours} />
      </div>
      <p>
        To save: <code>{JSON.stringify(colors)}</code>
      </p>
    </>
  );
}
/** Press a line, a bar, a slice or a name in the legend, and choose "Change colour". On a phone, hold your finger on it. */
export const PeopleChooseColours: Story = { render: (args) => <PeopleChooseDemo {...args} /> };
