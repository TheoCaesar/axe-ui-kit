import { cx } from "../utils/cx";
import { clamp } from "./scale";
import { circlePath, isInArc, linePath, markerPath, CHART_MARKERS } from "./shapes";
import {
  CHART_LABELS,
  type ChartColor,
  type ChartContext,
  type ChartLabels,
  type ChartLegend,
  type ChartLegendItem,
  type ChartNamedColor,
  type ChartPattern,
  type ChartPoint,
  type ChartPointInfo,
  type ChartScene,
  type ChartSeriesInput,
} from "./types";

/**
 * The frame around every chart.
 *
 * Anatomy:
 *
 *   figure.nexa-chart                    named by its label
 *     div.nexa-chart__header             optional: the label, and the button for the table
 *     div.nexa-chart__body
 *       div.nexa-chart__plot             tabindex=0, role="application": arrow keys go from value to value
 *         svg                            the marks of the scene, hidden from screen readers
 *         div.nexa-chart__tooltip        details of the active point
 *       ul.nexa-chart__legend            a button per series, to hide and show it
 *     div[aria-live]                     says the active point aloud
 *     table                              every value; visually hidden, or shown in place of the plot
 */

export interface ChartOptions {
  /** Height of the drawing, in px. The width follows from the place it is in. */
  height?: number;
  /** Where the names of the colours are. "auto": below the chart, when there is something to tell apart. */
  legend?: ChartLegend;
  /** Textures, dashes and other markers, so nobody has to go by colour alone. */
  patterns?: boolean;
  /** Shows the details of what you point at. */
  tooltip?: boolean;
  bordered?: boolean;
  /** Shows the label above the chart. It is always read by screen readers. */
  showLabel?: boolean;
  /** A button that shows the values as a table. */
  tableButton?: boolean;
}

export const CHART_DEFAULTS: Required<ChartOptions> = {
  height: 280,
  legend: "auto",
  patterns: false,
  tooltip: true,
  bordered: false,
  showLabel: false,
  tableButton: false,
};

export const CHART_CLASS = "nexa-chart";
/** The width before the chart knows its place, also in HTML made on a server. */
export const CHART_START_WIDTH = 600;
/** Rows in the hidden table. More would make the page slow, and nobody listens to them all. */
const HIDDEN_ROWS = 200;

export function getChartClassName(
  options: { bordered?: boolean; legend?: Exclude<ChartLegend, "auto"> } = {},
): string {
  return cx(
    CHART_CLASS,
    options.bordered && `${CHART_CLASS}--bordered`,
    `${CHART_CLASS}--legend-${options.legend ?? "none"}`,
  );
}

/** Where the legend goes. "auto" leaves it out when there is nothing to tell apart. */
export function getChartLegend(
  legend: ChartLegend | undefined,
  scene: Pick<ChartScene, "legend" | "scale">,
): Exclude<ChartLegend, "auto"> {
  if (scene.legend.length === 0 && !scene.scale) return "none";
  if (legend && legend !== "auto") return legend;
  return scene.legend.length > 1 || scene.scale ? "bottom" : "none";
}

export const getChartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({
  ...CHART_LABELS,
  ...labels,
});

// ---------- Colours ----------

const NAMED: Record<ChartNamedColor, string> = {
  primary: "var(--nexa-color-primary)",
  accent: "var(--nexa-color-accent)",
  neutral: "var(--nexa-color-text-muted)",
  success: "var(--nexa-color-success)",
  warning: "var(--nexa-color-warning)",
  danger: "var(--nexa-color-danger)",
  info: "var(--nexa-color-info)",
};

/** How many different colours the theme has for charts. */
export const CHART_COLOR_COUNT = 8;

/** The CSS colour. Without one, it follows from the place in the list, so a series keeps its colour when others are hidden. */
export function getChartColor(color: ChartColor | undefined, index: number): string {
  if (typeof color === "string") return NAMED[color as keyof typeof NAMED] ?? color;
  const slot = color ?? index + 1;
  return `var(--nexa-color-chart-${((Math.max(1, Math.round(slot)) - 1) % CHART_COLOR_COUNT) + 1})`;
}

const DASHES = ["", "6 4", "2 4", "10 4 2 4", "12 5", "4 2 1 2", "1 5", "8 3 2 3 2 3"];

export interface ResolvedChartSeries {
  key: string;
  label: string;
  color: string;
  index: number;
  hidden: boolean;
  /** Index in `scene.patterns`. */
  pattern?: number;
  dash?: string;
  marker: (typeof CHART_MARKERS)[number];
}

/** Gives every series its colour, and its pattern when asked. After 8 series the colours repeat, so then patterns are always on. */
export function resolveChartSeries(
  series: readonly ChartSeriesInput[],
  context: ChartContext,
  patterns: ChartPattern[],
): ResolvedChartSeries[] {
  return series.map((one, index) => {
    const color = getChartColor(one.color, index);
    const textured = context.patterns || index >= CHART_COLOR_COUNT;
    // The second round starts with another pattern than the first one.
    const variant = index + Math.floor(index / CHART_COLOR_COUNT);
    return {
      key: one.key,
      label: one.label ?? one.key,
      color,
      index,
      hidden: context.hidden?.has(one.key) ?? false,
      pattern: textured ? patterns.push({ variant: variant % CHART_PATTERN_COUNT, color }) - 1 : undefined,
      dash: textured ? DASHES[variant % DASHES.length] || undefined : undefined,
      marker: textured ? CHART_MARKERS[variant % CHART_MARKERS.length]! : "circle",
    };
  });
}

export function getSeriesLegend(
  series: readonly ResolvedChartSeries[],
  kind: ChartLegendItem["kind"],
): ChartLegendItem[] {
  return series.map((one) => ({
    id: one.key,
    label: one.label,
    color: one.color,
    kind,
    pattern: kind === "box" ? one.pattern : undefined,
    dash: kind === "line" ? one.dash : undefined,
    marker: kind === "dot" ? markerPath(one.marker, 8, 8, 5) : undefined,
    hidden: one.hidden,
    toggles: series.length > 1,
  }));
}

/** Textures of 8 by 8 px, drawn in white or black over the colour. */
export const CHART_PATTERN_PATHS: readonly string[] = [
  // Lines that go up
  "M-2 2L2 -2M0 8L8 0M6 10L10 6",
  // Lines that go down
  "M-2 6L2 10M0 0L8 8M6 -2L10 2",
  // Dots
  `${circlePath(2, 2, 1)}${circlePath(6, 6, 1)}`,
  // Lines across
  "M0 2H8M0 6H8",
  // Crossed lines
  "M0 0L8 8M8 0L0 8",
  // Upright lines
  "M2 0V8M6 0V8",
  // Squares
  "M0 4H8M4 0V8",
  // Zigzag
  "M0 6L4 2L8 6",
];
export const CHART_PATTERN_COUNT = CHART_PATTERN_PATHS.length;

// ---------- Pointing at things ----------

/** The point at this place in the drawing, or null. */
export function findChartPoint(points: readonly ChartPoint[], x: number, y: number): number | null {
  let best: number | null = null;
  let nearest = Infinity;
  for (const [i, { hit }] of points.entries()) {
    if (hit.type === "point") {
      const distance = Math.hypot(x - hit.x, y - hit.y);
      if (distance <= hit.radius && distance < nearest) {
        nearest = distance;
        best = i;
      }
    } else if (
      hit.type === "rect"
        ? x >= hit.x && x <= hit.x + hit.width && y >= hit.y && y <= hit.y + hit.height
        : isInArc(x, y, hit)
    ) {
      return i;
    }
  }
  return best;
}

/** Where an arrow key goes. Null for other keys. */
export function getChartMove(
  key: string,
  current: number | null,
  count: number,
  columns?: number,
): number | null {
  if (count === 0) return null;
  const last = count - 1;
  if (key === "Home") return 0;
  if (key === "End") return last;
  if (!/^Arrow(Left|Right|Up|Down)$/.test(key)) return null;
  if (current === null) return 0;
  const vertical = key === "ArrowUp" || key === "ArrowDown";
  const step = (vertical && columns ? columns : 1) * (key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1);
  const next = current + step;
  // Don't jump sideways at the top and bottom of a grid.
  return vertical && columns && (next < 0 || next > last) ? current : clamp(next, 0, last);
}

/** What a screen reader says about a point: "March: Revenue €4,000, Costs €2,500". */
export function getChartPointText(point: ChartPoint): string {
  const details = point.details.map((one) => `${one.label} ${one.value}`.trim()).join(", ");
  return [point.title, details].filter(Boolean).join(": ");
}

export function getChartPointInfo(point: ChartPoint): ChartPointInfo {
  const { title, details, data, index, series } = point;
  return { title, details, data, index, ...(series !== undefined && { series }) };
}

/** The rows for the table. The hidden one stops at 200. */
export function getChartTableRows(scene: ChartScene, visible: boolean): string[][] {
  return visible ? scene.table.rows : scene.table.rows.slice(0, HIDDEN_ROWS);
}

/** A chart without anything in it, but with its legend, so you can switch things on again. */
export function emptyScene(context: ChartContext, more: Partial<ChartScene> = {}): ChartScene {
  return {
    width: context.width,
    height: context.height,
    marks: [],
    points: [],
    legend: [],
    patterns: [],
    table: { head: [], rows: [] },
    ...more,
  };
}

/** The line in the legend of a line chart. */
export const CHART_LEGEND_LINE_PATH = linePath(1, 8, 23, 8);
