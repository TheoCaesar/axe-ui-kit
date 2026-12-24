import {
  getLineChart,
  getAreaChart,
  getBarChart,
  getPieChart,
  getDonutChart,
  getGauge,
  getActivityGauge,
  getRadarChart,
  getScatterChart,
  getBubbleChart,
  getHeatmap,
  getWaterfallChart,
  getCandlestickChart,
  getBulletChart,
  getBoxPlot,
  type LineChartOptions,
  type AreaChartOptions,
  type BarChartOptions,
  type PieChartOptions,
  type DonutChartOptions,
  type GaugeOptions,
  type ActivityGaugeOptions,
  type RadarChartOptions,
  type ScatterChartOptions,
  type BubbleChartOptions,
  type HeatmapOptions,
  type WaterfallChartOptions,
  type CandlestickChartOptions,
  type BulletChartOptions,
  type BoxPlotOptions,
} from "@nexa-ui/core";
import { ChartFrame, type ChartProps } from "./chart-frame";

/*
 * Every chart is a function in the core that returns what to draw. ChartFrame
 * draws it, and adds the details, the keyboard, the legend and the table.
 */

type Frame = Omit<ChartProps, "color">;

export interface LineChartProps extends Frame, LineChartOptions {}

/**
 * Lines through values, for how something changes over time.
 *
 *   <LineChart label="Revenue" data={rows} x="month" series={[{ key: "revenue", label: "Revenue" }]} />
 */
export function LineChart({
  data,
  x,
  series,
  xScale,
  curve,
  dots,
  connectGaps,
  endLabels,
  format,
  xFormat,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: LineChartProps) {
  const options: LineChartOptions = {
    data,
    x,
    series,
    xScale,
    curve,
    dots,
    connectGaps,
    endLabels,
    format,
    xFormat,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getLineChart(options, context)} />;
}

export interface AreaChartProps extends Frame, AreaChartOptions {}

/**
 * Lines with the space under them filled, for amounts that add up.
 *
 *   <AreaChart label="Visitors" data={rows} x="day" series={series} stack="stacked" />
 */
export function AreaChart({
  data,
  x,
  series,
  xScale,
  curve,
  dots,
  connectGaps,
  stack,
  format,
  xFormat,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: AreaChartProps) {
  const options: AreaChartOptions = {
    data,
    x,
    series,
    xScale,
    curve,
    dots,
    connectGaps,
    stack,
    format,
    xFormat,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getAreaChart(options, context)} />;
}

export interface BarChartProps extends Frame, BarChartOptions {}

/**
 * Horizontal bars, for comparing things with long names.
 *
 *   <BarChart label="Sales per country" data={rows} x="country" series={[{ key: "sales" }]} />
 */
export function BarChart({
  data,
  x,
  series,
  stack,
  showValues,
  maxBarSize,
  format,
  xFormat,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: BarChartProps) {
  const options: BarChartOptions = {
    data,
    x,
    series,
    stack,
    showValues,
    maxBarSize,
    format,
    xFormat,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getBarChart(options, context, "horizontal")} />;
}

export interface ColumnChartProps extends Frame, BarChartOptions {}

/**
 * Vertical bars, for comparing a few steps in time or short names.
 *
 *   <ColumnChart label="Sales per month" data={rows} x="month" series={series} stack="stacked" />
 */
export function ColumnChart({
  data,
  x,
  series,
  stack,
  showValues,
  maxBarSize,
  format,
  xFormat,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: ColumnChartProps) {
  const options: BarChartOptions = {
    data,
    x,
    series,
    stack,
    showValues,
    maxBarSize,
    format,
    xFormat,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getBarChart(options, context, "vertical")} />;
}

export interface PieChartProps extends Frame, PieChartOptions {}

/**
 * Parts of a whole. Best with two to five slices.
 *
 *   <PieChart label="Visits by device" data={[{ label: "Phone", value: 62 }, { label: "Laptop", value: 38 }]} />
 */
export function PieChart({ data, format, showValues, maxSlices, ...frame }: PieChartProps) {
  const options: PieChartOptions = { data, format, showValues, maxSlices };
  return <ChartFrame {...frame} build={(context) => getPieChart(options, context)} />;
}

export interface DonutChartProps extends Frame, DonutChartOptions {}

/**
 * A pie with a hole, with room for the total.
 *
 *   <DonutChart label="Budget" data={slices} centerValue="€2,400" centerLabel="Total" />
 */
export function DonutChart({
  data,
  format,
  showValues,
  maxSlices,
  centerValue,
  centerLabel,
  ...frame
}: DonutChartProps) {
  const options: DonutChartOptions = { data, format, showValues, maxSlices, centerValue, centerLabel };
  return <ChartFrame {...frame} build={(context) => getDonutChart(options, context)} />;
}

export interface GaugeProps extends Frame, GaugeOptions {}

/**
 * One value on a scale, with ranges that say if it is good.
 *
 *   <Gauge label="Credit score" value={712} min={300} max={850} ranges={ranges} />
 */
export function Gauge({
  value,
  min,
  max,
  shape,
  variant,
  color,
  ranges,
  target,
  format,
  caption,
  showLimits,
  ...frame
}: GaugeProps) {
  const options: GaugeOptions = {
    value,
    min,
    max,
    shape,
    variant,
    color,
    ranges,
    target,
    format,
    caption,
    showLimits,
  };
  return <ChartFrame {...frame} build={(context) => getGauge(options, context)} />;
}

export interface ActivityGaugeProps extends Frame, ActivityGaugeOptions {}

/**
 * Rings around each other, each filled as far as its goal is reached.
 *
 *   <ActivityGauge label="Today" data={[{ label: "Steps", value: 7200, max: 10000 }]} />
 */
export function ActivityGauge({
  data,
  format,
  centerValue,
  centerLabel,
  thickness,
  ...frame
}: ActivityGaugeProps) {
  const options: ActivityGaugeOptions = { data, format, centerValue, centerLabel, thickness };
  return <ChartFrame {...frame} build={(context) => getActivityGauge(options, context)} />;
}

export interface RadarChartProps extends Frame, RadarChartOptions {}

/**
 * Several scores per item as a shape, for comparing profiles.
 *
 *   <RadarChart label="Skills" data={rows} x="skill" series={[{ key: "ana", label: "Ana" }]} />
 */
export function RadarChart({ data, x, series, max, grid, dots, filled, format, ...frame }: RadarChartProps) {
  const options: RadarChartOptions = { data, x, series, max, grid, dots, filled, format };
  return <ChartFrame {...frame} build={(context) => getRadarChart(options, context)} />;
}

export interface ScatterChartProps extends Frame, ScatterChartOptions {}

/**
 * Dots with two values each, to see if one goes with the other.
 *
 *   <ScatterChart label="Price and size" data={[{ x: 54, y: 310000 }]} xTitle="Size" yTitle="Price" />
 */
export function ScatterChart({
  data,
  groups,
  xFormat,
  xMin,
  xMax,
  trendLine,
  format,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: ScatterChartProps) {
  const options: ScatterChartOptions = {
    data,
    groups,
    xFormat,
    xMin,
    xMax,
    trendLine,
    format,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getScatterChart(options, context)} />;
}

export interface BubbleChartProps extends Frame, BubbleChartOptions {}

/**
 * A scatter chart with a third value, shown by the size of the dot.
 *
 *   <BubbleChart label="Markets" data={[{ label: "Kenya", x: 4, y: 12, size: 55 }]} sizeTitle="People" />
 */
export function BubbleChart({
  data,
  groups,
  xFormat,
  xMin,
  xMax,
  sizeTitle,
  sizeFormat,
  showLabels,
  maxRadius,
  format,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: BubbleChartProps) {
  const options: BubbleChartOptions = {
    data,
    groups,
    xFormat,
    xMin,
    xMax,
    sizeTitle,
    sizeFormat,
    showLabels,
    maxRadius,
    format,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getBubbleChart(options, context)} />;
}

export interface HeatmapProps extends Frame, HeatmapOptions {}

/**
 * A table in colours: the stronger the colour, the higher the value.
 *
 *   <Heatmap label="Orders" data={[{ x: "09:00", y: "Monday", value: 12 }]} />
 */
export function Heatmap({
  data,
  scale,
  color,
  min,
  max,
  middle,
  showValues,
  format,
  xFormat,
  xTitle,
  yTitle,
  ...frame
}: HeatmapProps) {
  const options: HeatmapOptions = {
    data,
    scale,
    color,
    min,
    max,
    middle,
    showValues,
    format,
    xFormat,
    xTitle,
    yTitle,
  };
  return <ChartFrame {...frame} build={(context) => getHeatmap(options, context)} />;
}

export interface WaterfallChartProps extends Frame, WaterfallChartOptions {}

/**
 * How a start amount becomes an end amount, step by step.
 *
 *   <WaterfallChart label="Profit" data={[{ label: "Sales", value: 900 }, { label: "Costs", value: -300 }, { label: "Profit", total: true }]} />
 */
export function WaterfallChart({
  data,
  showValues,
  goodWhen,
  maxBarSize,
  format,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: WaterfallChartProps) {
  const options: WaterfallChartOptions = {
    data,
    showValues,
    goodWhen,
    maxBarSize,
    format,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getWaterfallChart(options, context)} />;
}

export interface CandlestickChartProps extends Frame, CandlestickChartOptions {}

/**
 * Open, high, low and close of a price per day or hour.
 *
 *   <CandlestickChart label="Share price" data={candles} showVolume />
 */
export function CandlestickChart({
  data,
  showVolume,
  volumeFormat,
  format,
  xFormat,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: CandlestickChartProps) {
  const options: CandlestickChartOptions = {
    data,
    showVolume,
    volumeFormat,
    format,
    xFormat,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getCandlestickChart(options, context)} />;
}

export interface BulletChartProps extends Frame, BulletChartOptions {}

/**
 * Values against their targets, in little height.
 *
 *   <BulletChart label="Goals" data={[{ label: "Revenue", value: 270, target: 250, ranges: [150, 225, 300] }]} />
 */
export function BulletChart({ data, format, color, rangeLabels, showValues, ...frame }: BulletChartProps) {
  const options: BulletChartOptions = { data, format, color, rangeLabels, showValues };
  return <ChartFrame {...frame} build={(context) => getBulletChart(options, context)} />;
}

export interface BoxPlotProps extends Frame, BoxPlotOptions {}

/**
 * How values are spread: the middle half in a box, and lines to the rest.
 *
 *   <BoxPlot label="Response times" data={[{ label: "API", values: [12, 15, 18, 40] }]} />
 */
export function BoxPlot({
  data,
  color,
  showOutliers,
  format,
  yTitle,
  xTitle,
  yMin,
  yMax,
  grid,
  references,
  ...frame
}: BoxPlotProps) {
  const options: BoxPlotOptions = {
    data,
    color,
    showOutliers,
    format,
    yTitle,
    xTitle,
    yMin,
    yMax,
    grid,
    references,
  };
  return <ChartFrame {...frame} build={(context) => getBoxPlot(options, context)} />;
}
