import { getUprightFrame, isNumber, type ChartAxisOptions } from "./axes";
import { CHART_DEFAULTS, emptyScene, getChartItemColor, getChartLabels, getPickedColor } from "./chart";
import { getChartFormatter } from "./scale";
import { boxPath, circlePath, linePath } from "./shapes";
import type { ChartColor, ChartContext, ChartMark, ChartPoint, ChartScene, ChartSwatch } from "./types";

export interface BoxPlotSummary {
  /** End of the lower line: the lowest value that isn't an outlier. */
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers: number[];
}
export interface BoxPlotItem extends Partial<BoxPlotSummary> {
  label: string;
  /** All measured values. Or give `min`, `q1`, `median`, `q3` and `max` yourself. */
  values?: readonly number[];
  color?: ChartColor;
}

export interface BoxPlotOptions extends Omit<ChartAxisOptions, "xFormat"> {
  data: readonly BoxPlotItem[];
  /** Colour of all boxes, unless a box has its own. */
  color?: ChartColor;
  showOutliers?: boolean;
}

export const BOX_PLOT_DEFAULTS = {
  ...CHART_DEFAULTS,
  color: "primary",
  showOutliers: true,
  grid: true,
} as const;

/** The value below which a part of the (sorted) values lies, as spreadsheets calculate it (QUARTILE.INC). */
export function getQuantile(sorted: readonly number[], part: number): number {
  const at = (sorted.length - 1) * part;
  const low = Math.floor(at);
  const from = sorted[low]!;
  return from + ((sorted[low + 1] ?? from) - from) * (at - low);
}

/** Half of the values are in the box. Further away than 1.5 times the box is an outlier (the rule of Tukey). */
export function getBoxPlotSummary(values: readonly number[]): BoxPlotSummary | null {
  const sorted = values.filter(isNumber).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const [q1, median, q3] = [getQuantile(sorted, 0.25), getQuantile(sorted, 0.5), getQuantile(sorted, 0.75)];
  const reach = 1.5 * (q3 - q1);
  const inside = sorted.filter((one) => one >= q1 - reach && one <= q3 + reach);
  return {
    min: Math.min(inside[0] ?? q1, q1),
    q1,
    median,
    q3,
    max: Math.max(inside.at(-1) ?? q3, q3),
    outliers: sorted.filter((one) => one < q1 - reach || one > q3 + reach),
  };
}

function summaryOf(item: BoxPlotItem): BoxPlotSummary | null {
  if (item.values) return getBoxPlotSummary(item.values);
  const { min, q1, median, q3, max, outliers = [] } = item;
  return [min, q1, median, q3, max].every(isNumber)
    ? { min: min!, q1: q1!, median: median!, q3: q3!, max: max!, outliers }
    : null;
}

export function getBoxPlot(options: BoxPlotOptions, context: ChartContext): ChartScene {
  const { data } = options;
  const labels = getChartLabels(context.labels);
  const write = getChartFormatter(options.format, context.locale);
  const showOutliers = options.showOutliers !== false;
  const boxes = data.map(summaryOf);
  const values = boxes.flatMap((one) =>
    one ? [one.min, one.max, ...(showOutliers ? one.outliers : [])] : [],
  );
  if (values.length === 0) return emptyScene(context);
  const { area, band, x, y, names, back, front } = getUprightFrame(
    data.map((one) => one.label),
    values,
    options,
    context,
    { from: "data" },
  );
  const size = Math.min(48, band * 0.5);
  const marks: ChartMark[] = [];
  const swatches: ChartSwatch[] = [];
  const points = boxes.flatMap((box, i): ChartPoint[] => {
    if (!box) return [];
    const item = data[i]!;
    const color = getPickedColor(
      context,
      item.label,
      getChartItemColor(context, item.color ?? options.color, i),
    );
    const swatch = String(i);
    swatches.push({ id: swatch, key: item.label, label: item.label, color });
    const at = x(i);
    const cap = size / 4;
    const shape = (part: string, d: string): ChartMark => ({ type: "shape", part, d, color, swatch });
    marks.push(
      shape(
        "whisker",
        linePath(at, y(box.max), at, y(box.q3)) +
          linePath(at, y(box.q1), at, y(box.min)) +
          linePath(at - cap, y(box.max), at + cap, y(box.max)) +
          linePath(at - cap, y(box.min), at + cap, y(box.min)),
      ),
      shape("box", boxPath(at - size / 2, y(box.q3), size, Math.max(1, y(box.q1) - y(box.q3)), 3)),
      shape("median", linePath(at - size / 2, y(box.median), at + size / 2, y(box.median))),
    );
    if (showOutliers && box.outliers.length > 0)
      marks.push(shape("outlier", box.outliers.map((one) => circlePath(at, y(one), 3.5)).join("")));
    return [
      {
        x: at + size / 2,
        y: y(box.median),
        title: names[i]!,
        details: [
          { label: labels.maximum, value: write(box.max) },
          { label: labels.quartile3, value: write(box.q3) },
          { label: labels.median, value: write(box.median), color },
          { label: labels.quartile1, value: write(box.q1) },
          { label: labels.minimum, value: write(box.min) },
          ...(box.outliers.length > 0 && showOutliers
            ? [
                {
                  label: labels.outliers,
                  value:
                    box.outliers.length > 5
                      ? String(box.outliers.length)
                      : box.outliers.map(write).join(" · "),
                },
              ]
            : []),
        ],
        hit: { type: "rect", x: at - band / 2, y: 0, width: band, height: context.height },
        active: [
          {
            type: "shape",
            part: "band-active",
            d: boxPath(at - band / 2, area.top, band, area.bottom - area.top, 4),
          },
        ],
        data: item,
        index: i,
        swatch,
      },
    ];
  });
  return {
    width: context.width,
    height: context.height,
    marks: [...back, ...marks, ...front],
    points,
    legend: [],
    swatches,
    patterns: [],
    table: {
      head: [
        options.xTitle ?? labels.category,
        labels.minimum,
        labels.quartile1,
        labels.median,
        labels.quartile3,
        labels.maximum,
      ],
      rows: boxes.map((box, i) => [
        names[i]!,
        ...(box ? [box.min, box.q1, box.median, box.q3, box.max].map(write) : Array<string>(5).fill("–")),
      ]),
    },
  };
}
