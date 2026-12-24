import { Component, booleanAttribute, input, numberAttribute } from "@angular/core";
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
  type ActivityRing,
  type BoxPlotItem,
  type BulletItem,
  type Candle,
  type ChartColor,
  type ChartContext,
  type ChartCurve,
  type ChartNumberFormat,
  type ChartReferenceInput,
  type ChartScene,
  type ChartSeriesInput,
  type ChartStack,
  type ChartXFormat,
  type ChartXScale,
  type GaugeRange,
  type GaugeShape,
  type GaugeVariant,
  type HeatmapCell,
  type HeatmapScale,
  type PieChartValues,
  type PieSlice,
  type RadarChartGrid,
  type ScatterGroupInput,
  type ScatterPoint,
  type WaterfallStep,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaChartBase, NexaChartView } from "./chart-view";

/*
 * Every chart is a function in the core that returns what to draw.
 * NexaChartView draws it, and adds the details, the keyboard, the legend and
 * the table. The inputs that all charts have are in NexaChartBase.
 */

/**
 * Lines through values, for how something changes over time.
 *
 *   <nexa-line-chart label="Revenue" [data]="rows" x="month" [series]="[{ key: 'revenue', label: 'Revenue' }]" />
 */
@Component({
  selector: "nexa-line-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaLineChart extends NexaChartBase {
  /** One object per place on the x axis: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  readonly data = input.required<readonly object[]>();
  /** The field with the x value. Dates are texts such as "2026-12-24". */
  readonly x = input.required<string>();
  /** Which fields to draw. */
  readonly series = input.required<readonly ChartSeriesInput[]>();
  readonly xScale = input<ChartXScale>();
  /** How the line goes from value to value. */
  readonly curve = input<ChartCurve>();
  /** A dot at every value. */
  readonly dots = input(false, { transform: booleanAttribute });
  /** Draws on where a value is missing. By default there is a gap. */
  readonly connectGaps = input(false, { transform: booleanAttribute });
  /** Writes the last value next to the end of each line. */
  readonly endLabels = input(false, { transform: booleanAttribute });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getLineChart(
      {
        data: this.data(),
        x: this.x(),
        series: this.series(),
        xScale: this.xScale(),
        curve: this.curve(),
        dots: this.dots(),
        connectGaps: this.connectGaps(),
        endLabels: this.endLabels(),
        format: this.format(),
        xFormat: this.xFormat(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * Lines with the space under them filled, for amounts that add up.
 *
 *   <nexa-area-chart label="Visitors" [data]="rows" x="day" [series]="series" stack="stacked" />
 */
@Component({
  selector: "nexa-area-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaAreaChart extends NexaChartBase {
  /** One object per place on the x axis: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  readonly data = input.required<readonly object[]>();
  /** The field with the x value. Dates are texts such as "2026-12-24". */
  readonly x = input.required<string>();
  /** Which fields to draw. */
  readonly series = input.required<readonly ChartSeriesInput[]>();
  readonly xScale = input<ChartXScale>();
  /** How the line goes from value to value. */
  readonly curve = input<ChartCurve>();
  /** A dot at every value. */
  readonly dots = input(false, { transform: booleanAttribute });
  /** Draws on where a value is missing. By default there is a gap. */
  readonly connectGaps = input(false, { transform: booleanAttribute });
  readonly stack = input<ChartStack>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getAreaChart(
      {
        data: this.data(),
        x: this.x(),
        series: this.series(),
        xScale: this.xScale(),
        curve: this.curve(),
        dots: this.dots(),
        connectGaps: this.connectGaps(),
        stack: this.stack(),
        format: this.format(),
        xFormat: this.xFormat(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * Horizontal bars, for comparing things with long names.
 *
 *   <nexa-bar-chart label="Sales per country" [data]="rows" x="country" [series]="[{ key: 'sales' }]" />
 */
@Component({
  selector: "nexa-bar-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaBarChart extends NexaChartBase {
  /** One object per category: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  readonly data = input.required<readonly object[]>();
  /** The field with the name of the category. */
  readonly x = input.required<string>();
  /** Which fields to draw. */
  readonly series = input.required<readonly ChartSeriesInput[]>();
  /** Several series next to each other ("none"), on top of each other, or as parts of 100%. */
  readonly stack = input<ChartStack>();
  /** Writes the value at the end of each bar, or in it when bars are stacked. Only where it fits. */
  readonly showValues = input(false, { transform: booleanAttribute });
  /** Thickest a bar gets, in px. */
  readonly maxBarSize = input(undefined, { transform: optionalNumber });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getBarChart(
      {
        data: this.data(),
        x: this.x(),
        series: this.series(),
        stack: this.stack(),
        showValues: this.showValues(),
        maxBarSize: this.maxBarSize(),
        format: this.format(),
        xFormat: this.xFormat(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
      "horizontal",
    );
  }
}

/**
 * Vertical bars, for comparing a few steps in time or short names.
 *
 *   <nexa-column-chart label="Sales per month" [data]="rows" x="month" [series]="series" stack="stacked" />
 */
@Component({
  selector: "nexa-column-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaColumnChart extends NexaChartBase {
  /** One object per category: `{ month: "Jan", revenue: 4200, costs: 2900 }`. */
  readonly data = input.required<readonly object[]>();
  /** The field with the name of the category. */
  readonly x = input.required<string>();
  /** Which fields to draw. */
  readonly series = input.required<readonly ChartSeriesInput[]>();
  /** Several series next to each other ("none"), on top of each other, or as parts of 100%. */
  readonly stack = input<ChartStack>();
  /** Writes the value at the end of each bar, or in it when bars are stacked. Only where it fits. */
  readonly showValues = input(false, { transform: booleanAttribute });
  /** Thickest a bar gets, in px. */
  readonly maxBarSize = input(undefined, { transform: optionalNumber });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getBarChart(
      {
        data: this.data(),
        x: this.x(),
        series: this.series(),
        stack: this.stack(),
        showValues: this.showValues(),
        maxBarSize: this.maxBarSize(),
        format: this.format(),
        xFormat: this.xFormat(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
      "vertical",
    );
  }
}

/**
 * Parts of a whole. Best with two to five slices.
 *
 *   <nexa-pie-chart label="Visits by device" [data]="[{ label: 'Phone', value: 62 }, { label: 'Laptop', value: 38 }]" />
 */
@Component({
  selector: "nexa-pie-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaPieChart extends NexaChartBase {
  readonly data = input.required<readonly PieSlice[]>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  readonly showValues = input<PieChartValues>();
  /** More slices than this are hard to compare. The smallest ones become one slice, "Other". */
  readonly maxSlices = input(undefined, { transform: optionalNumber });

  override build(context: ChartContext): ChartScene {
    return getPieChart(
      {
        data: this.data(),
        format: this.format(),
        showValues: this.showValues(),
        maxSlices: this.maxSlices(),
      },
      context,
    );
  }
}

/**
 * A pie with a hole, with room for the total.
 *
 *   <nexa-donut-chart label="Budget" [data]="slices" centerValue="€2,400" centerLabel="Total" />
 */
@Component({
  selector: "nexa-donut-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaDonutChart extends NexaChartBase {
  readonly data = input.required<readonly PieSlice[]>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  readonly showValues = input<PieChartValues>();
  /** More slices than this are hard to compare. The smallest ones become one slice, "Other". */
  readonly maxSlices = input(undefined, { transform: optionalNumber });
  /** Large text in the middle, such as the total. */
  readonly centerValue = input<string>();
  /** Small text under it. */
  readonly centerLabel = input<string>();

  override build(context: ChartContext): ChartScene {
    return getDonutChart(
      {
        data: this.data(),
        format: this.format(),
        showValues: this.showValues(),
        maxSlices: this.maxSlices(),
        centerValue: this.centerValue(),
        centerLabel: this.centerLabel(),
      },
      context,
    );
  }
}

/**
 * One value on a scale, with ranges that say if it is good.
 *
 *   <nexa-gauge label="Credit score" [value]="712" [min]="300" [max]="850" [ranges]="ranges" />
 */
@Component({
  selector: "nexa-gauge",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaGauge extends NexaChartBase {
  readonly value = input.required({ transform: numberAttribute });
  readonly min = input(undefined, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  readonly shape = input<GaugeShape>();
  readonly variant = input<GaugeVariant>();
  /** Without ranges, the color of the arc. */
  readonly color = input<ChartColor>();
  /** From low to high. The arc gets the colour of the range the value is in, and its name is shown. */
  readonly ranges = input<readonly GaugeRange[]>();
  /** A line across the arc, such as a goal. */
  readonly target = input(undefined, { transform: optionalNumber });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** Text under the number. Default: the name of the range. */
  readonly caption = input<string>();
  /** The numbers at both ends. */
  readonly showLimits = input(true, { transform: booleanAttribute });

  override build(context: ChartContext): ChartScene {
    return getGauge(
      {
        value: this.value(),
        min: this.min(),
        max: this.max(),
        shape: this.shape(),
        variant: this.variant(),
        color: this.color(),
        ranges: this.ranges(),
        target: this.target(),
        format: this.format(),
        caption: this.caption(),
        showLimits: this.showLimits(),
      },
      context,
    );
  }
}

/**
 * Rings around each other, each filled as far as its goal is reached.
 *
 *   <nexa-activity-gauge label="Today" [data]="[{ label: 'Steps', value: 7200, max: 10000 }]" />
 */
@Component({
  selector: "nexa-activity-gauge",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaActivityGauge extends NexaChartBase {
  /** From the outside to the inside. More than four are hard to read. */
  readonly data = input.required<readonly ActivityRing[]>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  readonly centerValue = input<string>();
  readonly centerLabel = input<string>();
  /** In px. Default: what fits. */
  readonly thickness = input(undefined, { transform: optionalNumber });

  override build(context: ChartContext): ChartScene {
    return getActivityGauge(
      {
        data: this.data(),
        format: this.format(),
        centerValue: this.centerValue(),
        centerLabel: this.centerLabel(),
        thickness: this.thickness(),
      },
      context,
    );
  }
}

/**
 * Several scores per item as a shape, for comparing profiles.
 *
 *   <nexa-radar-chart label="Skills" [data]="rows" x="skill" [series]="[{ key: 'ana', label: 'Ana' }]" />
 */
@Component({
  selector: "nexa-radar-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaRadarChart extends NexaChartBase {
  /** One object per corner: `{ skill: "Speed", team: 70, average: 55 }`. Three or more. */
  readonly data = input.required<readonly object[]>();
  /** The field with the name of the corner. */
  readonly x = input.required<string>();
  readonly series = input.required<readonly ChartSeriesInput[]>();
  /** The outer edge. Default: a round number above your data. */
  readonly max = input(undefined, { transform: optionalNumber });
  readonly grid = input<RadarChartGrid>();
  readonly dots = input(true, { transform: booleanAttribute });
  /** Fills the shapes. Off when many of them overlap. */
  readonly filled = input(true, { transform: booleanAttribute });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();

  override build(context: ChartContext): ChartScene {
    return getRadarChart(
      {
        data: this.data(),
        x: this.x(),
        series: this.series(),
        max: this.max(),
        grid: this.grid(),
        dots: this.dots(),
        filled: this.filled(),
        format: this.format(),
      },
      context,
    );
  }
}

/**
 * Dots with two values each, to see if one goes with the other.
 *
 *   <nexa-scatter-chart label="Price and size" [data]="[{ x: 54, y: 310000 }]" xTitle="Size" yTitle="Price" />
 */
@Component({
  selector: "nexa-scatter-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaScatterChart extends NexaChartBase {
  readonly data = input.required<readonly ScatterPoint[]>();
  readonly groups = input<readonly ScatterGroupInput[]>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartNumberFormat>();
  readonly xMin = input(undefined, { transform: optionalNumber });
  readonly xMax = input(undefined, { transform: optionalNumber });
  /** A straight line that fits the points of each group best. */
  readonly trendLine = input(false, { transform: booleanAttribute });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getScatterChart(
      {
        data: this.data(),
        groups: this.groups(),
        xFormat: this.xFormat(),
        xMin: this.xMin(),
        xMax: this.xMax(),
        trendLine: this.trendLine(),
        format: this.format(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * A scatter chart with a third value, shown by the size of the dot.
 *
 *   <nexa-bubble-chart label="Markets" [data]="[{ label: 'Kenya', x: 4, y: 12, size: 55 }]" sizeTitle="People" />
 */
@Component({
  selector: "nexa-bubble-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaBubbleChart extends NexaChartBase {
  readonly data = input.required<readonly ScatterPoint[]>();
  readonly groups = input<readonly ScatterGroupInput[]>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartNumberFormat>();
  readonly xMin = input(undefined, { transform: optionalNumber });
  readonly xMax = input(undefined, { transform: optionalNumber });
  /** What the size stands for, such as "Employees". */
  readonly sizeTitle = input<string>();
  readonly sizeFormat = input<ChartNumberFormat>();
  /** Writes the name of a point in its bubble, where it fits. */
  readonly showLabels = input(false, { transform: booleanAttribute });
  /** Radius of the largest bubble, in px. */
  readonly maxRadius = input(undefined, { transform: optionalNumber });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getBubbleChart(
      {
        data: this.data(),
        groups: this.groups(),
        xFormat: this.xFormat(),
        xMin: this.xMin(),
        xMax: this.xMax(),
        sizeTitle: this.sizeTitle(),
        sizeFormat: this.sizeFormat(),
        showLabels: this.showLabels(),
        maxRadius: this.maxRadius(),
        format: this.format(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * A table in colours: the stronger the colour, the higher the value.
 *
 *   <nexa-heatmap label="Orders" [data]="[{ x: '09:00', y: 'Monday', value: 12 }]" />
 */
@Component({
  selector: "nexa-heatmap",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaHeatmap extends NexaChartBase {
  readonly data = input.required<readonly HeatmapCell[]>();
  readonly scale = input<HeatmapScale>();
  readonly color = input<ChartColor>();
  /** Values that get the lightest and the strongest colour. Default: the lowest and highest in your data. */
  readonly min = input(undefined, { transform: optionalNumber });
  readonly max = input(undefined, { transform: optionalNumber });
  /** Where the two colours of "diverging" meet. */
  readonly middle = input(undefined, { transform: optionalNumber });
  /** Writes the value in each cell, where it fits. */
  readonly showValues = input(false, { transform: booleanAttribute });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  readonly xTitle = input<string>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();

  override build(context: ChartContext): ChartScene {
    return getHeatmap(
      {
        data: this.data(),
        scale: this.scale(),
        color: this.color(),
        min: this.min(),
        max: this.max(),
        middle: this.middle(),
        showValues: this.showValues(),
        format: this.format(),
        xFormat: this.xFormat(),
        xTitle: this.xTitle(),
        yTitle: this.yTitle(),
      },
      context,
    );
  }
}

/**
 * How a start amount becomes an end amount, step by step.
 *
 *   <nexa-waterfall-chart label="Profit" [data]="[{ label: 'Sales', value: 900 }, { label: 'Costs', value: -300 }, { label: 'Profit', total: true }]" />
 */
@Component({
  selector: "nexa-waterfall-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaWaterfallChart extends NexaChartBase {
  readonly data = input.required<readonly WaterfallStep[]>();
  /** Writes the value above each bar. */
  readonly showValues = input(true, { transform: booleanAttribute });
  /** Up is good for a profit, and bad for costs. */
  readonly goodWhen = input<"up" | "down">();
  readonly maxBarSize = input(undefined, { transform: optionalNumber });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getWaterfallChart(
      {
        data: this.data(),
        showValues: this.showValues(),
        goodWhen: this.goodWhen(),
        maxBarSize: this.maxBarSize(),
        format: this.format(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * Open, high, low and close of a price per day or hour.
 *
 *   <nexa-candlestick-chart label="Share price" [data]="candles" showVolume />
 */
@Component({
  selector: "nexa-candlestick-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaCandlestickChart extends NexaChartBase {
  /** Oldest first. Days without trade can be left out: they take no room. */
  readonly data = input.required<readonly Candle[]>();
  /** Bars at the bottom with how much was traded. */
  readonly showVolume = input(false, { transform: booleanAttribute });
  readonly volumeFormat = input<ChartNumberFormat>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** How the values along the x axis are written. */
  readonly xFormat = input<ChartXFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getCandlestickChart(
      {
        data: this.data(),
        showVolume: this.showVolume(),
        volumeFormat: this.volumeFormat(),
        format: this.format(),
        xFormat: this.xFormat(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}

/**
 * Values against their targets, in little height.
 *
 *   <nexa-bullet-chart label="Goals" [data]="[{ label: 'Revenue', value: 270, target: 250, ranges: [150, 225, 300] }]" />
 */
@Component({
  selector: "nexa-bullet-chart",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaBulletChart extends NexaChartBase {
  readonly data = input.required<readonly BulletItem[]>();
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  readonly color = input<ChartColor>();
  /** Names of the grey areas, from low to high. For the legend and the details. */
  readonly rangeLabels = input<readonly string[]>();
  readonly showValues = input(true, { transform: booleanAttribute });

  override build(context: ChartContext): ChartScene {
    return getBulletChart(
      {
        data: this.data(),
        format: this.format(),
        color: this.color(),
        rangeLabels: this.rangeLabels(),
        showValues: this.showValues(),
      },
      context,
    );
  }
}

/**
 * How values are spread: the middle half in a box, and lines to the rest.
 *
 *   <nexa-box-plot label="Response times" [data]="[{ label: 'API', values: [12, 15, 18, 40] }]" />
 */
@Component({
  selector: "nexa-box-plot",
  imports: [NexaChartView],
  host: { style: "display: block; min-width: 0" },
  template: `<nexa-chart-view [chart]="this" />`,
})
export class NexaBoxPlot extends NexaChartBase {
  readonly data = input.required<readonly BoxPlotItem[]>();
  /** Colour of all boxes, unless a box has its own. */
  readonly color = input<ChartColor>();
  readonly showOutliers = input(true, { transform: booleanAttribute });
  /** How numbers are written, in the axis, the details and the labels. */
  readonly format = input<ChartNumberFormat>();
  /** Name of the axis with the numbers. */
  readonly yTitle = input<string>();
  readonly xTitle = input<string>();
  /** Where the axis starts and ends. Default: round numbers around your data. */
  readonly yMin = input(undefined, { transform: optionalNumber });
  readonly yMax = input(undefined, { transform: optionalNumber });
  readonly grid = input(true, { transform: booleanAttribute });
  /** Lines across the chart, such as a target or an average. */
  readonly references = input<readonly ChartReferenceInput[]>();

  override build(context: ChartContext): ChartScene {
    return getBoxPlot(
      {
        data: this.data(),
        color: this.color(),
        showOutliers: this.showOutliers(),
        format: this.format(),
        yTitle: this.yTitle(),
        xTitle: this.xTitle(),
        yMin: this.yMin(),
        yMax: this.yMax(),
        grid: this.grid(),
        references: this.references(),
      },
      context,
    );
  }
}
