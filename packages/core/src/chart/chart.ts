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
  type ChartPickedColors,
  type ChartPoint,
  type ChartPointInfo,
  type ChartScene,
  type ChartSeriesInput,
  type ChartSwatch,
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
  /**
   * Colours for this chart, instead of those of the theme. In the order of the legend, or of your data when there is no
   * legend. A Heatmap goes from the first to the last.
   */
  colors?: readonly ChartColor[];
  /** Shows the details of what you point at. */
  tooltip?: boolean;
  bordered?: boolean;
  /** Shows the label above the chart. It is always read by screen readers. */
  showLabel?: boolean;
  /** A button that shows the values as a table. */
  tableButton?: boolean;
  /**
   * Lets people change the colours, from a menu. It opens with a click, a right-click, a long press or Enter, and from the
   * names in the legend. "right-click" leaves the click and the legend as they are.
   */
  colorMenu?: ChartColorMenu;
}

export type ChartColorMenu = boolean | "right-click";

export const CHART_DEFAULTS: Required<Omit<ChartOptions, "colors">> = {
  height: 280,
  legend: "auto",
  patterns: false,
  tooltip: true,
  bordered: false,
  showLabel: false,
  tableButton: false,
  colorMenu: false,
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
  colorMenu: ChartColorMenu = false,
): Exclude<ChartLegend, "auto"> {
  if (scene.legend.length === 0 && !scene.scale) return "none";
  if (legend && legend !== "auto") return legend;
  // One name is worth showing when it opens the menu.
  return scene.legend.length > (colorMenu === true ? 0 : 1) || scene.scale ? "bottom" : "none";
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

const placeIn = (slot: number, count: number) => (Math.max(1, Math.round(slot)) - 1) % count;

/**
 * The CSS colour. Without one, it follows from the place in the list, so a series keeps its colour when others are
 * hidden. `colors` is the list of the chart itself. The numbers in it are the colours of the theme.
 */
export function getChartColor(
  color: ChartColor | undefined,
  index: number,
  colors?: readonly ChartColor[],
): string {
  const slot = color ?? index + 1;
  const picked = typeof slot === "number" && colors?.length ? colors[placeIn(slot, colors.length)]! : slot;
  if (typeof picked === "number") return `var(--nexa-color-chart-${placeIn(picked, CHART_COLOR_COUNT) + 1})`;
  return NAMED[picked as ChartNamedColor] ?? keepVisible(picked);
}

export const isNamedColor = (color: string): color is ChartNamedColor => Object.hasOwn(NAMED, color);

/** The theme checks its own colours. One you pick yourself gets the same care, for light and dark. */
const keepVisible = (color: string) =>
  `oklch(from ${color} clamp(var(--nexa-chart-lightness-min, 0), l, var(--nexa-chart-lightness-max, 1)) c h)`;

/** The colour that somebody chose for it, or else its own. */
export function getPickedColor(context: ChartContext, key: string, color: string): string {
  const picked = context.pickedColors?.[key];
  return typeof picked === "string" ? keepVisible(picked) : color;
}

/** For charts where each place has a meaning, such as up and down. A place that isn't in `colors` keeps its own colour. */
export function getChartRoleColor(context: ChartContext, index: number, fallback: ChartColor): string {
  return getChartColor(context.colors?.[index] ?? fallback, index);
}

/** For charts with one colour. With more in `colors`, every item gets the next one. */
export function getChartItemColor(
  context: ChartContext,
  color: ChartColor | undefined,
  index: number,
): string {
  return getChartColor(color ?? (context.colors?.length ? undefined : "primary"), index, context.colors);
}

const DASHES = ["", "6 4", "2 4", "10 4 2 4", "12 5", "4 2 1 2", "1 5", "8 3 2 3 2 3"];

export interface ResolvedChartSeries {
  key: string;
  /** Its name in `pickedColors`. */
  colorKey: string;
  label: string;
  color: string;
  index: number;
  hidden: boolean;
  /** Index in `scene.patterns`. */
  pattern?: number;
  dash?: string;
  marker: (typeof CHART_MARKERS)[number];
  /** The colour of one value, when `colorBy` gives it another one. */
  lookOf: (value: number, row: object, index: number) => { color: string; pattern?: number };
  /** Can values differ in colour? */
  varies: boolean;
}

/** Gives every series its colour, and its pattern when asked. When the colours start again, patterns are always on. */
export function resolveChartSeries(
  series: readonly (ChartSeriesInput & { colorKey?: string })[],
  context: ChartContext,
  patterns: ChartPattern[],
): ResolvedChartSeries[] {
  const count = context.colors?.length || CHART_COLOR_COUNT;
  return series.map((one, index) => {
    const colorKey = one.colorKey ?? one.key;
    const color = getPickedColor(context, colorKey, getChartColor(one.color, index, context.colors));
    const textured = context.patterns || index >= count;
    // The second round starts with another pattern than the first one.
    const variant = (index + Math.floor(index / count)) % CHART_PATTERN_COUNT;
    const looks = new Map<string, { color: string; pattern?: number }>();
    const lookFor = (own: string) => {
      let look = looks.get(own);
      if (!look) {
        look = { color: own, pattern: textured ? patterns.push({ variant, color: own }) - 1 : undefined };
        looks.set(own, look);
      }
      return look;
    };
    return {
      key: one.key,
      colorKey,
      label: one.label ?? one.key,
      color,
      index,
      hidden: context.hidden?.has(one.key) ?? false,
      pattern: lookFor(color).pattern,
      dash: textured ? DASHES[variant % DASHES.length] || undefined : undefined,
      marker: textured ? CHART_MARKERS[variant % CHART_MARKERS.length]! : "circle",
      lookOf: (value, row, i) => {
        // What somebody chose in the menu goes before the colours by value.
        const own = context.pickedColors?.[colorKey] === undefined ? one.colorBy?.(value, row, i) : undefined;
        return lookFor(own === undefined ? color : getChartColor(own, index, context.colors));
      },
      varies: one.colorBy !== undefined,
    };
  });
}

export const getSeriesSwatches = (series: readonly ResolvedChartSeries[]): ChartSwatch[] =>
  series.map(({ key, colorKey, label, color }) => ({ id: key, key: colorKey, label, color }));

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

/** The colours the menu is about: of what was pressed, or else all of them. */
export function getChartMenuSwatches(
  scene: Pick<ChartScene, "points" | "swatches">,
  { swatch, index }: { swatch?: string; index?: number | null },
): ChartSwatch[] {
  const point = index === null || index === undefined ? undefined : scene.points[index];
  const id = swatch ?? point?.swatch ?? point?.series;
  const one = scene.swatches.find((other) => other.id === id);
  return one ? [one] : scene.swatches;
}

/** With another colour, or without it: then the chart shows its own again. */
export function setPickedColor(
  picked: ChartPickedColors,
  key: string,
  color: string | null,
): ChartPickedColors {
  const others = Object.entries(picked).filter(([name]) => name !== key);
  return Object.fromEntries(color === null ? others : [...others, [key, color]]);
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
    swatches: [],
    patterns: [],
    table: { head: [], rows: [] },
    ...more,
  };
}

/** The line in the legend of a line chart. */
export const CHART_LEGEND_LINE_PATH = linePath(1, 8, 23, 8);
