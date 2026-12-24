/**
 * What every chart has in common.
 *
 * A chart is a pure function: options and a size go in, a `ChartScene` comes
 * out. A scene is a list of lines, shapes and texts with their place, plus
 * everything you can point at. React and Angular only have to draw it, so a
 * chart is the same in both, and a new chart needs no new drawing code.
 */

export const CHART_LEGENDS = ["auto", "bottom", "top", "right", "none"] as const;
/** "auto": below the chart, and only when there is more than one thing to tell apart. */
export type ChartLegend = (typeof CHART_LEGENDS)[number];

export const CHART_NAMED_COLORS = [
  "primary",
  "accent",
  "neutral",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export type ChartNamedColor = (typeof CHART_NAMED_COLORS)[number];
/**
 * 1 to 8: a chart colour of the theme, or of the `colors` of this chart. Or a colour with a meaning, or any CSS colour.
 * A CSS colour that is hard to see on the page gets a bit darker or lighter.
 */
export type ChartColor = number | ChartNamedColor | (string & {});

/** As in `Intl.NumberFormat`, or your own function. */
export type ChartNumberFormat = Intl.NumberFormatOptions | ((value: number) => string);
/** As in `Intl.DateTimeFormat` for dates, or your own function. */
export type ChartXFormat = Intl.DateTimeFormatOptions | ((value: string | number) => string);

/** Texts, for translation. */
export interface ChartLabels {
  /** Shown when there is nothing to draw. */
  noData: string;
  /** Read when the chart gets focus. */
  hint: string;
  showTable: string;
  showChart: string;
  /** First column of the table. */
  category: string;
  value: string;
  share: string;
  total: string;
  other: string;
  target: string;
  increase: string;
  decrease: string;
  open: string;
  high: string;
  low: string;
  close: string;
  change: string;
  volume: string;
  median: string;
  quartile1: string;
  quartile3: string;
  minimum: string;
  maximum: string;
  outliers: string;
  /** The menu for colours. */
  colors: string;
  changeColor: string;
  originalColor: string;
  originalColors: string;
  hide: string;
  show: string;
  /** Read after the name of something that was hidden. */
  hidden: string;
  done: string;
}

export const CHART_LABELS: ChartLabels = {
  noData: "No data",
  hint: "Use the arrow keys to read the values.",
  showTable: "Show as table",
  showChart: "Show as chart",
  category: "Category",
  value: "Value",
  share: "Share",
  total: "Total",
  other: "Other",
  target: "Target",
  increase: "Increase",
  decrease: "Decrease",
  open: "Open",
  high: "High",
  low: "Low",
  close: "Close",
  change: "Change",
  volume: "Volume",
  median: "Median",
  quartile1: "Lower quartile",
  quartile3: "Upper quartile",
  minimum: "Minimum",
  maximum: "Maximum",
  outliers: "Outliers",
  colors: "Colours",
  changeColor: "Change colour",
  originalColor: "Original colour",
  originalColors: "All original colours",
  hide: "Hide",
  show: "Show",
  hidden: "hidden",
  done: "Done",
};

/**
 * Colours that people chose themselves, by name: `{ revenue: "#b45309" }`. The name is the `key` of a series or group,
 * and the `label` of a slice, ring, range, row or box. It is plain data, so you can save it as it is.
 */
export type ChartPickedColors = Readonly<Record<string, string>>;

/** What the drawing depends on besides the options of the chart itself. */
export interface ChartContext {
  /** In px. */
  width: number;
  height: number;
  /** Ids of what was switched off in the legend. */
  hidden?: ReadonlySet<string>;
  /** Textures, dashes and other markers besides colour. */
  patterns?: boolean;
  /** Instead of the chart colours of the theme. */
  colors?: readonly ChartColor[];
  /** What people chose in the colour menu. */
  pickedColors?: ChartPickedColors;
  locale?: string;
  labels?: Partial<ChartLabels>;
}

/** One line, set of bars or area. */
export interface ChartSeriesInput {
  /** The field of a row that holds the number. */
  key: string;
  /** Shown in the legend and the details. Default: the key. */
  label?: string;
  color?: ChartColor;
  /**
   * Another colour for some of the values, such as red below zero: `(value) => (value < 0 ? "danger" : undefined)`.
   * For bars, and for the dots of lines. `undefined` keeps the colour of the series.
   */
  colorBy?(value: number, row: object, index: number): ChartColor | undefined;
}

/** A line across the chart, such as a target or an average. */
export interface ChartReferenceInput {
  value: number;
  label?: string;
}

export type ChartAnchor = "start" | "middle" | "end";
export type ChartMarker = "circle" | "square" | "diamond" | "triangle" | "cross" | "star";

/** Something drawn with a path. */
export interface ChartShape {
  type: "shape";
  d: string;
  /** The class is `nexa-chart__<part>`. */
  part: string;
  /** A CSS colour. */
  color?: string;
  /** Which of `scene.patterns` fills it. */
  pattern?: number;
  /** For lines: `stroke-dasharray`. */
  dash?: string;
  opacity?: number;
  /** Thickness of the line in px, when it follows from the size of the chart. */
  width?: number;
  /** What it belongs to in the legend. */
  series?: string;
  /** Id of its swatch, when that isn't the series. */
  swatch?: string;
}
export interface ChartText {
  type: "text";
  x: number;
  y: number;
  text: string;
  part: string;
  anchor: ChartAnchor;
  /** The colour behind it, for a text in a bar or cell: it becomes black or white. */
  color?: string;
  series?: string;
}
export type ChartMark = ChartShape | ChartText;

export interface ChartDetail {
  label: string;
  value: string;
  color?: string;
}

/** Where the pointer has to be. */
export type ChartHit =
  | { type: "rect"; x: number; y: number; width: number; height: number }
  /** Angles in radians, clockwise from 12 o'clock. */
  | { type: "arc"; x: number; y: number; inner: number; outer: number; start: number; end: number }
  /** The nearest one wins, up to `radius`. */
  | { type: "point"; x: number; y: number; radius: number };

/** Something you can point at, or reach with the arrow keys. */
export interface ChartPoint {
  /** Where the details are shown. */
  x: number;
  y: number;
  title: string;
  details: ChartDetail[];
  hit: ChartHit;
  /** Drawn while this is the active one. */
  active: ChartShape[];
  /** The part of your data it stands for. */
  data: unknown;
  /** Its place in your data. */
  index: number;
  series?: string;
  /** Id of its swatch, when that isn't the series. */
  swatch?: string;
}

export interface ChartLegendItem {
  id: string;
  label: string;
  color: string;
  kind: "box" | "line" | "dot";
  pattern?: number;
  dash?: string;
  marker?: string;
  hidden: boolean;
  /** Can it be switched off? */
  toggles: boolean;
}

/** One colour of the chart that people can change. */
export interface ChartSwatch {
  id: string;
  /** Its name in `pickedColors`. */
  key: string;
  label: string;
  color: string;
}

export interface ChartPattern {
  /** Which of the textures. */
  variant: number;
  color: string;
}

export interface ChartScene {
  width: number;
  height: number;
  marks: ChartMark[];
  points: ChartPoint[];
  legend: ChartLegendItem[];
  swatches: ChartSwatch[];
  /** The colours from low to high, for a Heatmap. */
  scale?: { colors: string[]; low: string; high: string };
  patterns: ChartPattern[];
  table: { head: string[]; rows: string[][] };
  /** How many points are side by side, when up and down go to another row. */
  columns?: number;
  /** One sentence for screen readers, besides the label. */
  summary?: string;
}

/** What `onActiveChange` and `onSelect` tell. */
export interface ChartPointInfo {
  title: string;
  details: ChartDetail[];
  /** The part of your data it stands for. */
  data: unknown;
  /** Its place in your data. */
  index: number;
  /** Key of the series or group, when it belongs to one. */
  series?: string;
}
