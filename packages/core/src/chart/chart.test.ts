import { describe, expect, it, vi } from "vitest";
import {
  attachChart,
  findChartPoint,
  getActivityGauge,
  getAreaChart,
  getBarChart,
  getBoxPlot,
  getBoxPlotSummary,
  getBubbleChart,
  getBulletChart,
  getCandlestickChart,
  getChartColor,
  getChartLegend,
  getChartMenuSwatches,
  getChartMove,
  getChartPointText,
  getDonutChart,
  getGauge,
  getGaugeRange,
  getHeatmap,
  getLineChart,
  getPieChart,
  getRadarChart,
  getScatterChart,
  getTrend,
  getWaterfallBars,
  getWaterfallChart,
  groupSlices,
  placeChartTooltip,
  setPickedColor,
  type ChartColorMenu,
  type ChartContext,
  type ChartScene,
} from "./index";
import {
  fitText,
  formatXValue,
  getNiceTicks,
  getTextWidth,
  getTickFormatter,
  getTimeTicks,
  parseChartDate,
} from "./scale";
import { curvePath, isInArc, slicePath } from "./shapes";

const context: ChartContext = { width: 600, height: 280, locale: "en-GB" };
const months = [
  { month: "Jan", revenue: 4200, costs: 2900 },
  { month: "Feb", revenue: 3800, costs: 3100 },
  { month: "Mar", revenue: 5100, costs: 2700 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];
const shapes = (scene: ChartScene, part: string) =>
  scene.marks.filter((one) => one.type === "shape" && one.part === part);
const texts = (scene: ChartScene, part: string) =>
  scene.marks.flatMap((one) => (one.type === "text" && one.part === part ? [one.text] : []));
const candle = (x: string, open: number, high: number, low: number, close: number, volume = 100) => ({
  x,
  open,
  high,
  low,
  close,
  volume,
});

describe("numbers along an axis", () => {
  it("are round, and cover the data", () => {
    expect(getNiceTicks(0, 4870, 5).values).toEqual([0, 1000, 2000, 3000, 4000, 5000]);
    expect(getNiceTicks(-3, 7, 5).values).toEqual([-4, -2, 0, 2, 4, 6, 8]);
    expect(getNiceTicks(0, 0.3, 3).values).toEqual([0, 0.1, 0.2, 0.3]);
  });
  it("keep the limits you set, and survive data that is all the same", () => {
    const fixed = getNiceTicks(0, 90, 5, { min: 5, max: 95 });
    expect([fixed.min, fixed.max]).toEqual([5, 95]);
    expect(fixed.values).toEqual([20, 40, 60, 80]);
    expect(getNiceTicks(5, 5, 4).max).toBeGreaterThan(5);
    expect(getNiceTicks(0, 0, 4).max).toBeGreaterThan(0);
  });
  it("are short from 10,000 on, with the same decimals", () => {
    const write = (max: number, count: number, format?: Intl.NumberFormatOptions) => {
      const ticks = getNiceTicks(0, max, count);
      return ticks.values.map(getTickFormatter(ticks, format, "en-US"));
    };
    expect(write(20_000, 2)).toEqual(["0", "10K", "20K"]);
    expect(write(1, 2)).toEqual(["0.0", "0.5", "1.0"]);
    expect(write(1, 2, { style: "percent" })).toEqual(["0%", "50%", "100%"]);
    expect(write(200, 2, { style: "currency", currency: "EUR" })).toEqual(["€0", "€100", "€200"]);
  });
});

describe("dates", () => {
  it("stay the same day in every time zone", () => {
    expect(new Date(parseChartDate("2026-12-24")).toISOString()).toBe("2026-12-24T00:00:00.000Z");
    expect(new Date(parseChartDate("2026-12-24T09:30")).toISOString()).toBe("2026-12-24T09:30:00.000Z");
    expect(formatXValue("2026-12-24", undefined, "en-GB", true)).toBe("24 Dec 2026");
  });
  it("have ticks at the start of days, weeks on Mondays, months and years", () => {
    const ticks = (from: string, to: string, count: number) =>
      getTimeTicks(parseChartDate(from), parseChartDate(to), count).values.map((one) =>
        new Date(one).toISOString().slice(0, 10),
      );
    expect(ticks("2026-01-15", "2026-06-15", 6)).toEqual([
      "2026-02-01",
      "2026-03-01",
      "2026-04-01",
      "2026-05-01",
      "2026-06-01",
    ]);
    for (const day of ticks("2026-11-01", "2026-12-10", 7)) expect(new Date(day).getUTCDay()).toBe(1);
    expect(ticks("2020-05-01", "2026-05-01", 8)).toHaveLength(6);
  });
});

describe("texts and shapes", () => {
  it("cuts a text that doesn't fit", () => {
    expect(fitText("Short", 200)).toBe("Short");
    const cut = fitText("A very long name of a product", 80);
    expect(cut.endsWith("…")).toBe(true);
    expect(getTextWidth(cut)).toBeLessThanOrEqual(80);
  });
  it("never draws a smooth line above the highest value", () => {
    const d = curvePath(
      [
        { x: 0, y: 50 },
        { x: 10, y: 10 },
        { x: 20, y: 10 },
        { x: 30, y: 60 },
      ],
      "smooth",
    );
    const ys = [...d.matchAll(/-?[\d.]+ (-?[\d.]+)/g)].map((one) => Number(one[1]));
    expect(Math.min(...ys)).toBe(10);
    expect(Math.max(...ys)).toBe(60);
  });
  it("knows what is in a piece of a ring", () => {
    const ring = { x: 0, y: 0, inner: 5, outer: 10, start: 0, end: Math.PI / 2 };
    expect(isInArc(5, -5, ring)).toBe(true);
    expect(isInArc(-5, -5, ring)).toBe(false);
    expect(isInArc(1, -1, ring)).toBe(false);
    expect(isInArc(-5, -5, { ...ring, start: -Math.PI, end: Math.PI })).toBe(true);
  });
  it("draws a whole ring when there is one slice", () => {
    expect(slicePath(50, 50, 20, 40, 0, 2 * Math.PI).match(/M/g)).toHaveLength(2);
  });
});

describe("pointing and keys", () => {
  it("finds the nearest point, and only close by", () => {
    const { points } = getScatterChart(
      {
        data: [
          { x: 0, y: 0 },
          { x: 10, y: 10 },
        ],
      },
      context,
    );
    const [first] = points;
    expect(findChartPoint(points, first!.x + 5, first!.y - 5)).toBe(0);
    expect(findChartPoint(points, 300, 60)).toBeNull();
  });
  it("walks with the arrow keys, and stays within a grid", () => {
    expect(getChartMove("ArrowRight", null, 5)).toBe(0);
    expect(getChartMove("ArrowRight", 4, 5)).toBe(4);
    expect(getChartMove("ArrowLeft", 2, 5)).toBe(1);
    expect(getChartMove("End", 0, 5)).toBe(4);
    expect(getChartMove("ArrowDown", 1, 6, 3)).toBe(4);
    expect(getChartMove("ArrowDown", 4, 6, 3)).toBe(4);
    expect(getChartMove("a", 1, 6)).toBeNull();
    expect(getChartMove("ArrowRight", null, 0)).toBeNull();
  });

  const setup = (colorMenu: ChartColorMenu = false) => {
    const listeners = new Map<string, (event: object) => void>();
    const source = {
      addEventListener: (type: string, listener: (event: never) => void) =>
        void listeners.set(type, listener as (event: object) => void),
      removeEventListener: (type: string) => void listeners.delete(type),
    };
    const plot = {
      ...source,
      clientWidth: 300,
      // Half as wide as the scene, as before the first measurement.
      getBoundingClientRect: () => ({ left: 100, top: 50, width: 300, height: 140 }),
      contains: () => false,
      ownerDocument: { addEventListener: () => {}, removeEventListener: () => {} },
    };
    let active: number | null = null;
    const scene = getBarChart({ data: months, x: "month", series }, context, "vertical");
    const onActive = vi.fn((index: number | null) => void (active = index));
    const onSelect = vi.fn();
    const onMenu = vi.fn();
    const stop = attachChart(plot, {
      getScene: () => scene,
      getActive: () => active,
      onActive,
      onSelect,
      getColorMenu: () => colorMenu,
      onMenu,
    });
    const fire = (type: string, event: object = {}) =>
      listeners.get(type)!({ pointerType: "mouse", preventDefault() {}, stopPropagation() {}, ...event });
    return { listeners, fire, onActive, onSelect, onMenu, stop, scene, plot };
  };
  it("follows the mouse, also when the drawing is scaled", () => {
    const { fire, onActive, onSelect, scene } = setup();
    const at = { clientX: 100 + scene.points[1]!.x / 2 - 10, clientY: 100 };
    fire("pointermove", at);
    expect(onActive).toHaveBeenLastCalledWith(1, false);
    fire("pointermove", at);
    expect(onActive).toHaveBeenCalledTimes(1);
    fire("click", at);
    expect(onSelect).toHaveBeenCalledWith(1);
    fire("pointerleave");
    expect(onActive).toHaveBeenLastCalledWith(null, false);
  });
  it("keeps the details of a tap, and reads them aloud", () => {
    const { fire, onActive, scene } = setup();
    const at = { clientX: 100 + scene.points[0]!.x / 2 - 10, clientY: 100, pointerType: "touch" };
    fire("pointerdown", at);
    fire("focus");
    fire("pointerleave", at);
    expect(onActive.mock.calls).toEqual([[0, true]]);
  });
  it("starts at the first value on focus, and closes with Escape", () => {
    const { fire, onActive, onSelect, stop, listeners } = setup();
    fire("focus");
    expect(onActive).toHaveBeenLastCalledWith(0, true);
    fire("keydown", { key: "ArrowRight" });
    expect(onActive).toHaveBeenLastCalledWith(1, true);
    fire("keydown", { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith(1);
    fire("keydown", { key: "ArrowRight", ctrlKey: true });
    fire("keydown", { key: "Escape" });
    expect(onActive).toHaveBeenLastCalledWith(null, false);
    stop();
    expect(listeners.size).toBe(0);
  });
  it("opens the menu for colours with a click, a right-click and Enter", () => {
    const { fire, onMenu, onSelect, onActive, scene } = setup(true);
    const at = { clientX: 100 + scene.points[1]!.x / 2 - 10, clientY: 100 };
    fire("pointerdown", at);
    fire("click", at);
    expect(onSelect).toHaveBeenCalledWith(1);
    expect(onActive).toHaveBeenLastCalledWith(null, false);
    expect(onMenu).toHaveBeenLastCalledWith(
      expect.objectContaining({ index: 1, x: at.clientX, focus: "none" }),
    );
    fire("contextmenu", { ...at, button: 2 });
    expect(onMenu).toHaveBeenCalledTimes(2);
    fire("keydown", { key: "Home" });
    fire("keydown", { key: "Enter" });
    expect(onMenu).toHaveBeenLastCalledWith(expect.objectContaining({ index: 0, focus: "first" }));
    // Focus comes back from the menu: the keyboard goes on at the same value.
    fire("focus");
    expect(onActive).toHaveBeenLastCalledWith(0, true);
  });
  it("leaves the click alone with right-click, and does nothing without the option", () => {
    const right = setup("right-click");
    const at = { clientX: 100 + right.scene.points[1]!.x / 2 - 10, clientY: 100 };
    right.fire("click", at);
    expect(right.onSelect).toHaveBeenCalled();
    expect(right.onMenu).not.toHaveBeenCalled();
    right.fire("contextmenu", { ...at, button: 2 });
    expect(right.onMenu).toHaveBeenCalledTimes(1);
    const off = setup();
    const preventDefault = vi.fn();
    off.fire("contextmenu", { ...at, button: 2, preventDefault });
    expect(preventDefault).not.toHaveBeenCalled();
    expect(off.onMenu).not.toHaveBeenCalled();
  });
  it("opens it once with a long press, while a tap shows the details", () => {
    vi.useFakeTimers();
    const { fire, onMenu, onSelect, scene } = setup(true);
    const at = { clientX: 100 + scene.points[1]!.x / 2 - 10, clientY: 100, pointerType: "touch" };
    fire("pointerdown", at);
    fire("pointerup", at);
    fire("click", at);
    vi.advanceTimersByTime(1000);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onMenu).not.toHaveBeenCalled();
    fire("pointerdown", at);
    vi.advanceTimersByTime(600);
    fire("contextmenu", { ...at, button: 0 });
    fire("pointerup", at);
    fire("click", at);
    expect(onMenu).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
    // A finger that moves is scrolling.
    fire("pointerdown", at);
    fire("pointermove", { ...at, clientY: 160 });
    vi.advanceTimersByTime(600);
    expect(onMenu).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
  it("keeps the details inside the chart", () => {
    const { plot } = setup();
    const place = (x: number, width: number) => {
      const tooltip = { offsetWidth: width, offsetHeight: 60, style: { left: "", top: "" } };
      placeChartTooltip(tooltip, plot, context, { x, y: 100 });
      return parseInt(tooltip.style.left);
    };
    expect(place(100, 100)).toBe(64);
    expect(place(500, 100)).toBe(136);
    expect(place(300, 200)).toBe(50);
  });
});

describe("colours and legend", () => {
  it("come from the theme, by place or by name", () => {
    expect(getChartColor(undefined, 0)).toBe("var(--nexa-color-chart-1)");
    expect(getChartColor(undefined, 9)).toBe("var(--nexa-color-chart-2)");
    expect(getChartColor(3, 0)).toBe("var(--nexa-color-chart-3)");
    expect(getChartColor("danger", 0)).toBe("var(--nexa-color-danger)");
    // Your own colour stays light or dark enough for the theme.
    expect(getChartColor("#123456", 0)).toMatch(/^oklch\(from #123456 clamp\(/);
  });
  it("shows a legend only when there is something to tell apart", () => {
    const one = getLineChart({ data: months, x: "month", series: series.slice(0, 1) }, context);
    const two = getLineChart({ data: months, x: "month", series }, context);
    expect(getChartLegend("auto", one)).toBe("none");
    expect(getChartLegend(undefined, two)).toBe("bottom");
    expect(getChartLegend("top", one)).toBe("top");
    expect(getChartLegend("none", two)).toBe("none");
  });
  it("keeps the colour of a series when another one is hidden", () => {
    const scene = getLineChart(
      { data: months, x: "month", series },
      { ...context, hidden: new Set(["revenue"]) },
    );
    expect(shapes(scene, "line").map((one) => one.color)).toEqual(["var(--nexa-color-chart-2)"]);
    expect(scene.legend.map((one) => one.hidden)).toEqual([true, false]);
  });
  it("adds patterns on request, and always from the ninth series on", () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ key: `k${i}` }));
    const data = [{ x: "a", ...Object.fromEntries(many.map((one, i) => [one.key, i + 1])) }];
    const scene = getBarChart({ data, x: "x", series: many }, context);
    expect(
      shapes(scene, "bar").filter((one) => one.type === "shape" && one.pattern !== undefined),
    ).toHaveLength(2);
    const all = getBarChart({ data, x: "x", series: many }, { ...context, patterns: true });
    expect(all.patterns).toHaveLength(10);
  });
});

describe("line and area", () => {
  it("has a point per row with every series, and a table", () => {
    const scene = getLineChart({ data: months, x: "month", series }, context);
    expect(scene.points).toHaveLength(3);
    expect(getChartPointText(scene.points[2]!)).toBe("Mar: Revenue 5,100, Costs 2,700");
    expect(scene.table.head).toEqual(["Category", "Revenue", "Costs"]);
    expect(scene.table.rows[0]).toEqual(["Jan", "4,200", "2,900"]);
  });
  it("leaves a gap where a value is missing, unless you ask to connect", () => {
    const data = [
      { x: "a", v: 1 },
      { x: "b", v: 2 },
      { x: "c", v: null },
      { x: "d", v: 4 },
      { x: "e", v: 5 },
      { x: "f" },
      { x: "g", v: 3 },
    ];
    const one = { data, x: "x", series: [{ key: "v" }] };
    const scene = getLineChart(one, context);
    expect(shapes(scene, "line")).toHaveLength(2);
    // The last value stands alone, so it has a dot.
    expect(shapes(scene, "dot")).toHaveLength(1);
    expect(scene.points).toHaveLength(5);
    expect(shapes(getLineChart({ ...one, connectGaps: true }, context), "line")).toHaveLength(1);
  });
  it("puts dates as far apart as they are in time", () => {
    const data = ["2026-01-01", "2026-01-02", "2026-01-11"].map((day, v) => ({ day, v }));
    const [a, b, c] = getLineChart(
      { data, x: "day", series: [{ key: "v" }], xScale: "time" },
      context,
    ).points;
    expect((c!.x - b!.x) / (b!.x - a!.x)).toBeCloseTo(9);
  });
  it("stacks, and shows parts of 100%", () => {
    const data = [
      { x: "a", p: 30, q: 10 },
      { x: "b", p: 10, q: 10 },
    ];
    const scene = getAreaChart(
      { data, x: "x", series: [{ key: "p" }, { key: "q" }], stack: "percent" },
      context,
    );
    expect(scene.points[0]!.details.map((one) => one.value)).toEqual(["75% (30)", "25% (10)"]);
    expect(texts(scene, "tick")).toContain("100%");
  });
  it("draws references, and nothing but a legend without data", () => {
    const scene = getLineChart(
      { data: months, x: "month", series, references: [{ value: 4500, label: "Target" }] },
      context,
    );
    expect(texts(scene, "reference-label")).toEqual(["Target 4,500"]);
    const empty = getLineChart({ data: [], x: "month", series }, context);
    expect([empty.marks, empty.points, empty.legend.length]).toEqual([[], [], 2]);
  });
});

describe("bars", () => {
  it("start at zero, also when all values are far from it", () => {
    const scene = getBarChart(
      {
        data: [
          { x: "a", v: 980 },
          { x: "b", v: 990 },
        ],
        x: "x",
        series: [{ key: "v" }],
      },
      context,
      "vertical",
    );
    expect(texts(scene, "tick")).toContain("0");
  });
  it("stack upwards and downwards, with the total in the details", () => {
    const data = [{ x: "a", p: 5, q: -3, r: 2 }];
    const scene = getBarChart(
      { data, x: "x", series: [{ key: "p" }, { key: "q" }, { key: "r" }], stack: "stacked" },
      context,
    );
    expect(shapes(scene, "bar")).toHaveLength(3);
    expect(scene.points[0]!.details.at(-1)).toEqual({ label: "Total", value: "4" });
  });
  it("write values where they fit", () => {
    const scene = getBarChart({ data: months, x: "month", series, showValues: true }, context);
    expect(texts(scene, "value")).toContain("5,100");
  });
});

describe("pie", () => {
  it("adds up the smallest slices", () => {
    const data = [40, 1, 30, 2, 20, 3].map((value, i) => ({ label: `s${i}`, value }));
    const slices = groupSlices(data, 4, "Other");
    expect(slices.map((one) => [one.label, one.value])).toEqual([
      ["s0", 40],
      ["s2", 30],
      ["s4", 20],
      ["Other", 6],
    ]);
    expect(getPieChart({ data, maxSlices: 4 }, context).points.at(-1)!.details).toHaveLength(5);
  });
  it("calculates the shares again when a slice is hidden", () => {
    const data = [
      { label: "a", value: 50 },
      { label: "b", value: 25 },
      { label: "c", value: 25 },
    ];
    const scene = getDonutChart({ data, centerValue: "100" }, { ...context, hidden: new Set(["0"]) });
    expect(scene.points.map((one) => one.details[1]!.value)).toEqual(["50%", "50%"]);
    expect(texts(scene, "center-value")).toEqual(["100"]);
    expect(getPieChart({ data: [{ label: "a", value: 0 }] }, context).marks).toEqual([]);
  });
});

describe("gauges", () => {
  const ranges = [
    { to: 50, label: "Low" },
    { to: 80, label: "Fair" },
    { to: 100, label: "Good" },
  ];
  it("take the colour and the name of the range", () => {
    expect([50, 51, 120].map((value) => getGaugeRange(value, ranges))).toEqual([0, 1, 2]);
    const scene = getGauge({ value: 72, ranges }, context);
    expect(texts(scene, "center-label")).toEqual(["Fair"]);
    expect(scene.summary).toBe("72, Fair");
    expect(scene.points).toHaveLength(4);
  });
  it("draw a needle, a target, and nothing in the arc at the minimum", () => {
    const scene = getGauge({ value: 0, target: 80, variant: "needle", ranges, shape: "half" }, context);
    expect(shapes(scene, "needle")).toHaveLength(1);
    expect(shapes(scene, "target")).toHaveLength(1);
    expect(shapes(getGauge({ value: 0 }, context), "ring")).toHaveLength(0);
  });
  it("have a full ring at or above the goal", () => {
    const scene = getActivityGauge(
      {
        data: [
          { label: "Steps", value: 12_000, max: 10_000 },
          { label: "Sleep", value: 0, max: 8 },
        ],
      },
      context,
    );
    expect(shapes(scene, "track")).toHaveLength(2);
    expect(shapes(scene, "ring")).toHaveLength(1);
    expect(scene.points[0]!.details.at(-1)!.value).toBe("120%");
  });
});

describe("radar, scatter and bubble", () => {
  it("needs three corners", () => {
    const radar = (count: number) =>
      getRadarChart({ data: months.slice(0, count), x: "month", series }, context);
    expect(radar(2).marks).toEqual([]);
    expect(shapes(radar(3), "area")).toHaveLength(2);
    expect(radar(3).points).toHaveLength(3);
  });
  it("finds the trend", () => {
    const trend = getTrend([0, 1, 2, 3].map((x) => ({ x, y: 2 * x + 1 })))!;
    expect([trend.slope, trend.start]).toEqual([2, 1]);
    expect(
      getTrend([
        { x: 1, y: 1 },
        { x: 1, y: 4 },
      ]),
    ).toBeNull();
  });
  it("goes from left to right with the keyboard, whatever the order of the data", () => {
    const data = [
      { x: 9, y: 1, label: "last" },
      { x: 2, y: 5, label: "first" },
    ];
    expect(getScatterChart({ data }, context).points.map((one) => one.title)).toEqual(["first", "last"]);
  });
  it("draws small bubbles in front of large ones", () => {
    const data = [
      { x: 1, y: 1, size: 1 },
      { x: 2, y: 2, size: 100 },
    ];
    const [first] = shapes(getBubbleChart({ data, sizeTitle: "People" }, context), "bubble");
    expect(first!.type === "shape" && first!.d).toContain("a32 32");
  });
});

describe("heatmap", () => {
  const data = [
    { x: "Mon", y: "Morning", value: -4 },
    { x: "Tue", y: "Morning", value: 8 },
    { x: "Mon", y: "Evening", value: null },
  ];
  it("goes through the grid, with empty cells", () => {
    const scene = getHeatmap({ data, showValues: true }, context);
    expect(scene.columns).toBe(2);
    expect(scene.points).toHaveLength(4);
    expect(shapes(scene, "cell-empty")).toHaveLength(2);
    expect(scene.table.rows).toEqual([
      ["Morning", "-4", "8"],
      ["Evening", "–", "–"],
    ]);
  });
  it("gives the same distance from the middle the same strength", () => {
    const { scale } = getHeatmap({ data, scale: "diverging" }, context);
    expect([scale!.low, scale!.high]).toEqual(["-8", "8"]);
    expect(scale!.colors[0]).toContain("chart-negative) 100%");
    expect(scale!.colors.at(-1)).toContain("chart-positive) 100%");
  });
});

describe("waterfall, candlestick, bullet and box plot", () => {
  const steps = [
    { label: "Sales", value: 900 },
    { label: "Costs", value: -300 },
    { label: "Profit", total: true },
  ];
  it("adds up the steps", () => {
    expect(getWaterfallBars(steps)).toEqual([
      { from: 0, to: 900, kind: "increase" },
      { from: 900, to: 600, kind: "decrease" },
      { from: 0, to: 600, kind: "total" },
    ]);
    const scene = getWaterfallChart({ data: steps }, context);
    expect(texts(scene, "value")).toEqual(["+900", "−300", "600"]);
    const costs = getWaterfallChart({ data: steps, goodWhen: "down" }, context);
    expect(costs.legend[0]!.color).toBe("var(--nexa-color-danger)");
  });
  it("puts names that don't fit next to each other on two rows", () => {
    const data = ["Sales", "Services", "Income", "Salaries", "Rent", "Marketing", "Profit"].map((label) => ({
      label,
      value: 5,
    }));
    const names = (width: number) =>
      getWaterfallChart({ data, showValues: false }, { ...context, width }).marks.flatMap((one) =>
        one.type === "text" && data.some(({ label }) => label === one.text) ? [one.y] : [],
      );
    expect(names(360)).toHaveLength(7);
    expect(new Set(names(360)).size).toBe(2);
    expect(new Set(names(900)).size).toBe(1);
  });
  it("opens candles that went up, and fills those that went down", () => {
    const data = [candle("2026-12-21", 10, 14, 9, 13), candle("2026-12-22", 13, 13.5, 10, 11)];
    const scene = getCandlestickChart({ data, showVolume: true }, context);
    expect(shapes(scene, "candle-open")).toHaveLength(1);
    expect(shapes(scene, "candle")).toHaveLength(1);
    expect(shapes(scene, "volume")).toHaveLength(2);
    expect(scene.points[0]!.title).toBe("21 Dec 2026");
    expect(scene.points[0]!.details.find((one) => one.label === "Change")!.value).toBe("+30.00%");
  });
  it("names the range a bullet is in", () => {
    const item = { label: "Revenue", value: 230, target: 250, ranges: [150, 225, 300] };
    const scene = getBulletChart({ data: [item], rangeLabels: ["Poor", "Fair", "Good"] }, context);
    expect(shapes(scene, "range")).toHaveLength(3);
    expect(scene.points[0]!.details.at(-1)!.value).toBe("Good");
    expect(scene.legend).toHaveLength(3);
  });
  it("calculates quartiles and outliers as a spreadsheet does", () => {
    expect(getBoxPlotSummary([1, 2, 3, 4, 5, 6, 7, 8, 40])).toEqual({
      min: 1,
      q1: 3,
      median: 5,
      q3: 7,
      max: 8,
      outliers: [40],
    });
    expect(getBoxPlotSummary([])).toBeNull();
    const own = { label: "API", min: 1, q1: 2, median: 3, q3: 4, max: 5 };
    expect(getBoxPlot({ data: [own, { label: "No data" }] }, context).points).toHaveLength(1);
  });
});

describe("every chart", () => {
  const all: Record<string, (context: ChartContext) => ChartScene> = {
    line: (c) =>
      getLineChart({ data: months, x: "month", series, endLabels: true, yTitle: "€", xTitle: "Month" }, c),
    area: (c) => getAreaChart({ data: months, x: "month", series, stack: "stacked", curve: "smooth" }, c),
    bar: (c) => getBarChart({ data: months, x: "month", series, showValues: true }, c),
    column: (c) =>
      getBarChart({ data: months, x: "month", series, showValues: true, stack: "stacked" }, c, "vertical"),
    pie: (c) => getPieChart({ data: months.map((one) => ({ label: one.month, value: one.costs })) }, c),
    gauge: (c) => getGauge({ value: 40, target: 60 }, c),
    half: (c) => getGauge({ value: 40, shape: "half", variant: "needle" }, c),
    rings: (c) => getActivityGauge({ data: [{ label: "Steps", value: 60 }], centerValue: "60%" }, c),
    radar: (c) => getRadarChart({ data: months, x: "month", series }, c),
    scatter: (c) =>
      getScatterChart({ data: months.map((one) => ({ x: one.costs, y: one.revenue })), trendLine: true }, c),
    bubble: (c) =>
      getBubbleChart({ data: months.map((one, i) => ({ x: one.costs, y: one.revenue, size: i })) }, c),
    heatmap: (c) =>
      getHeatmap(
        { data: months.map((one) => ({ x: one.month, y: "a", value: one.costs })), showValues: true },
        c,
      ),
    waterfall: (c) =>
      getWaterfallChart({ data: months.map((one) => ({ label: one.month, value: one.costs })) }, c),
    candlestick: (c) =>
      getCandlestickChart({ data: [candle("2026-12-21", 10, 14, 9, 13)], showVolume: true }, c),
    bullet: (c) => getBulletChart({ data: [{ label: "Revenue", value: 230, target: 250, max: 300 }] }, c),
    box: (c) => getBoxPlot({ data: [{ label: "API", values: [1, 2, 3, 30] }] }, c),
  };
  for (const [name, build] of Object.entries(all)) {
    it(`${name} stays inside its drawing, in every size`, () => {
      for (const [width, height] of [
        [1200, 400],
        [600, 280],
        [320, 220],
        [160, 120],
      ] as const) {
        const scene = build({ ...context, width, height });
        expect(scene.points.length).toBeGreaterThan(0);
        for (const mark of scene.marks) {
          if (mark.type === "shape") expect(mark.d).not.toMatch(/NaN|Infinity|undefined/);
          else {
            const at = `${mark.text} at ${mark.x}, ${mark.y} of ${width} by ${height}`;
            const wide = getTextWidth(mark.text) * 0.85;
            const start =
              mark.anchor === "start" ? mark.x : mark.anchor === "end" ? mark.x - wide : mark.x - wide / 2;
            expect(mark.y, at).toBeGreaterThanOrEqual(0);
            expect(mark.y, at).toBeLessThanOrEqual(height);
            if (width >= 320) {
              expect(mark.y, at).toBeGreaterThanOrEqual(5);
              expect(mark.y, at).toBeLessThanOrEqual(height - 5);
              expect(start, at).toBeGreaterThanOrEqual(-4);
              expect(start + wide, at).toBeLessThanOrEqual(width + 4);
            }
          }
        }
        for (const point of scene.points) {
          expect(point.details.length).toBeGreaterThan(0);
          expect(Number.isFinite(point.x + point.y)).toBe(true);
        }
        for (const row of scene.table.rows) expect(row).toHaveLength(scene.table.head.length);
      }
    });
  }
});

describe("changing colours", () => {
  const colorsOf = (scene: ChartScene, part: string) =>
    scene.marks.flatMap((one) => (one.type === "shape" && one.part === part ? [one.color] : []));
  const theme = (name: string | number) =>
    `var(--nexa-color-${typeof name === "number" ? `chart-${name}` : name})`;
  const bars = { data: months, x: "month", series };

  it("takes a list for the whole chart, in the order of the legend", () => {
    const scene = getBarChart(bars, { ...context, colors: [3, "danger"] });
    expect(scene.legend.map((one) => one.color)).toEqual([theme(3), theme("danger")]);
    // A colour of its own wins, and a number means a place in the list.
    const own = getBarChart(
      { ...bars, series: [{ ...series[0]!, color: 2 }, series[1]!] },
      { ...context, colors: [3, "danger"] },
    );
    expect(own.legend[0]!.color).toBe(theme("danger"));
  });

  it("gives a bar its own colour by value", () => {
    const change = {
      key: "change",
      label: "Change",
      colorBy: (value: number) => (value < 0 ? "danger" : undefined),
    };
    const data = [
      { month: "Jan", change: 4 },
      { month: "Feb", change: -2 },
    ];
    const scene = getBarChart({ data, x: "month", series: [change] }, context);
    expect(colorsOf(scene, "bar")).toEqual([theme(1), theme("danger")]);
    expect(scene.points[1]!.details[0]!.color).toBe(theme("danger"));
  });

  it("lets the colour somebody chose go before the ones by value", () => {
    const change = { key: "change", label: "Change", colorBy: () => "danger" as const };
    const scene = getBarChart(
      { data: [{ month: "Jan", change: -2 }], x: "month", series: [change] },
      { ...context, pickedColors: { change: "#0f766e" } },
    );
    expect(colorsOf(scene, "bar")[0]).toContain("#0f766e");
  });

  it("leaves the pale end of a heatmap pale", () => {
    const data = [
      { x: "Mon", y: "9:00", value: 1 },
      { x: "Tue", y: "9:00", value: 4 },
    ];
    const scene = getHeatmap({ data }, { ...context, colors: ["#fde68a", "danger"] });
    expect(colorsOf(scene, "cell")[0]).toBe(`color-mix(in oklab, ${theme("danger")} 0%, #fde68a)`);
  });

  it("gives every chart something to change, and shows what was chosen", () => {
    const candles = [candle("2026-01-05", 10, 14, 9, 12), candle("2026-01-06", 12, 13, 8, 9)];
    const steps = [
      { label: "Start", value: 5 },
      { label: "More", value: 3 },
      { label: "Less", value: -2 },
    ];
    const box = { label: "A", min: 1, q1: 2, median: 3, q3: 4, max: 5 };
    const cells = [
      { x: "Mon", y: "9:00", value: -1 },
      { x: "Tue", y: "9:00", value: 4 },
    ];
    const charts: [string, string[], (own: ChartContext) => ChartScene][] = [
      ["line", ["revenue", "costs"], (own) => getLineChart(bars, own)],
      ["area", ["revenue", "costs"], (own) => getAreaChart(bars, own)],
      ["bar", ["revenue", "costs"], (own) => getBarChart(bars, own)],
      ["radar", ["revenue", "costs"], (own) => getRadarChart(bars, own)],
      [
        "pie",
        ["A", "B"],
        (own) =>
          getPieChart(
            {
              data: [
                { label: "A", value: 1 },
                { label: "B", value: 2 },
              ],
            },
            own,
          ),
      ],
      ["gauge", ["value"], (own) => getGauge({ value: 40 }, own)],
      [
        "ranges",
        ["Low", "High"],
        (own) =>
          getGauge(
            {
              value: 40,
              ranges: [
                { label: "Low", to: 50 },
                { label: "High", to: 100 },
              ],
            },
            own,
          ),
      ],
      ["rings", ["Move"], (own) => getActivityGauge({ data: [{ label: "Move", value: 60 }] }, own)],
      [
        "bullet",
        ["Sales"],
        (own) => getBulletChart({ data: [{ label: "Sales", value: 60, target: 70 }] }, own),
      ],
      ["box plot", ["A"], (own) => getBoxPlot({ data: [box] }, own)],
      ["candles", ["increase", "decrease"], (own) => getCandlestickChart({ data: candles }, own)],
      ["waterfall", ["increase", "decrease"], (own) => getWaterfallChart({ data: steps }, own)],
      ["heatmap", ["value"], (own) => getHeatmap({ data: cells }, own)],
      ["diverging", ["low", "high"], (own) => getHeatmap({ data: cells, scale: "diverging" }, own)],
    ];
    for (const [name, keys, draw] of charts) {
      const before = draw(context);
      expect(
        before.swatches.map((one) => one.key),
        name,
      ).toEqual(expect.arrayContaining(keys));
      const ids = new Set(before.swatches.map((one) => one.id));
      expect(ids.size, name).toBe(before.swatches.length);
      for (const point of before.points) {
        const id = point.swatch ?? point.series;
        if (id !== undefined) expect(ids.has(id), `${name}: ${id}`).toBe(true);
      }
      for (const key of keys) {
        const after = draw({ ...context, pickedColors: { [key]: "#0f766e" } });
        expect(after.swatches.find((one) => one.key === key)!.color, name).toContain("#0f766e");
        expect(JSON.stringify(after.marks), `${name}: ${key}`).toContain("#0f766e");
      }
    }
  });

  it("knows what the menu is about", () => {
    const scene = getBarChart(bars, context);
    const keys = (at: { swatch?: string; index?: number }) =>
      getChartMenuSwatches(scene, at).map((one) => one.key);
    expect(keys({ swatch: "costs", index: 0 })).toEqual(["costs"]);
    // A month has both, so you choose which one.
    expect(keys({ index: 0 })).toEqual(["revenue", "costs"]);
    expect(setPickedColor({ costs: "#111111" }, "revenue", "#222222")).toEqual({
      costs: "#111111",
      revenue: "#222222",
    });
    expect(setPickedColor({ costs: "#111111" }, "costs", null)).toEqual({});
  });
});
