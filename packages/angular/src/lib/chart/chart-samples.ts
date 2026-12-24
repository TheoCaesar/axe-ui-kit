import {
  CHART_LEGENDS,
  type ActivityRing,
  type BoxPlotItem,
  type BulletItem,
  type Candle,
  type ChartLegend,
  type ChartSeriesInput,
  type GaugeRange,
  type HeatmapCell,
  type PieSlice,
  type ScatterPoint,
  type WaterfallStep,
} from "@nexa-ui/core";

/** Data for the stories. Made up, and the same in React and Angular. Not part of the package. */

export const EUROS: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
};

export const months = [
  { month: "Jan", revenue: 42_000, costs: 29_000, profit: 13_000 },
  { month: "Feb", revenue: 38_500, costs: 31_000, profit: 7_500 },
  { month: "Mar", revenue: 51_200, costs: 30_400, profit: 20_800 },
  { month: "Apr", revenue: 47_800, costs: 33_900, profit: 13_900 },
  { month: "May", revenue: 58_300, costs: 35_100, profit: 23_200 },
  { month: "Jun", revenue: 63_900, costs: 36_800, profit: 27_100 },
  { month: "Jul", revenue: 60_100, costs: 38_200, profit: 21_900 },
  { month: "Aug", revenue: 66_700, costs: 37_500, profit: 29_200 },
];
export const moneySeries: ChartSeriesInput[] = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
  { key: "profit", label: "Profit" },
];

export const visitors = [
  { day: "Mon", search: 420, social: 210, email: 90, direct: 160 },
  { day: "Tue", search: 480, social: 190, email: 240, direct: 170 },
  { day: "Wed", search: 510, social: 260, email: 120, direct: 180 },
  { day: "Thu", search: 470, social: 310, email: 80, direct: 190 },
  { day: "Fri", search: 390, social: 350, email: 70, direct: 150 },
  { day: "Sat", search: 260, social: 420, email: 30, direct: 90 },
  { day: "Sun", search: 240, social: 390, email: 40, direct: 80 },
];
export const visitorSeries: ChartSeriesInput[] = [
  { key: "search", label: "Search" },
  { key: "social", label: "Social media" },
  { key: "email", label: "Email" },
  { key: "direct", label: "Direct" },
];

/** A value for every day from 1 September, with a weekend dip. */
export const days = Array.from({ length: 112 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 8, 1 + i));
  const weekend = date.getUTCDay() % 6 === 0;
  return {
    date: date.toISOString().slice(0, 10),
    orders: Math.round(140 + i * 0.9 + 26 * Math.sin(i / 9) + 9 * Math.sin(i * 2.1) - (weekend ? 45 : 0)),
  };
});

export const readings = [21.4, 21.9, 22.6, null, null, 23.8, 23.1, 22.4, null, 21.7, 21.2, 20.9].map(
  (temperature, i) => ({ time: `${String(8 + i).padStart(2, "0")}:00`, temperature }),
);

export const languages = [
  { name: "JavaScript and TypeScript", share: 38 },
  { name: "Python", share: 27 },
  { name: "Java", share: 15 },
  { name: "C#", share: 11 },
  { name: "Go", share: 9 },
];

export const answers = [
  { question: "Easy to use", agree: 62, neutral: 23, disagree: 15 },
  { question: "Fast enough", agree: 48, neutral: 30, disagree: 22 },
  { question: "Good support", agree: 71, neutral: 18, disagree: 11 },
  { question: "Worth the price", agree: 39, neutral: 34, disagree: 27 },
];
export const answerSeries: ChartSeriesInput[] = [
  { key: "agree", label: "Agree", color: "success" },
  { key: "neutral", label: "Neutral", color: "neutral" },
  { key: "disagree", label: "Disagree", color: "danger" },
];

export const growth = [
  { quarter: "Q1", change: 4.2 },
  { quarter: "Q2", change: -1.8 },
  { quarter: "Q3", change: 2.6 },
  { quarter: "Q4", change: -3.1 },
];

export const traffic: PieSlice[] = [
  { label: "Search", value: 5120 },
  { label: "Social media", value: 2840 },
  { label: "Direct", value: 1960 },
  { label: "Email", value: 1130 },
];
export const countries: PieSlice[] = [
  ["Netherlands", 410],
  ["Germany", 320],
  ["Belgium", 210],
  ["France", 160],
  ["Spain", 60],
  ["Italy", 40],
  ["Poland", 32],
  ["Austria", 18],
  ["Denmark", 12],
  ["Portugal", 9],
].map(([label, value]) => ({ label: String(label), value: Number(value) }));

export const scoreRanges: GaugeRange[] = [
  { to: 50, label: "Poor" },
  { to: 80, label: "Fair" },
  { to: 100, label: "Good" },
];

export const activity: ActivityRing[] = [
  { label: "Move", value: 420, max: 500 },
  { label: "Exercise", value: 24, max: 30 },
  { label: "Stand", value: 7, max: 12 },
];

export const skills = [
  { skill: "Speed", team: 78, average: 62 },
  { skill: "Quality", team: 88, average: 70 },
  { skill: "Planning", team: 54, average: 66 },
  { skill: "Teamwork", team: 91, average: 74 },
  { skill: "Testing", team: 69, average: 58 },
  { skill: "Design", team: 60, average: 72 },
];
export const skillSeries: ChartSeriesInput[] = [
  { key: "team", label: "Our team" },
  { key: "average", label: "Average" },
];

/** Homes for sale: the larger, the more expensive, with some spread. */
export const homes: ScatterPoint[] = Array.from({ length: 48 }, (_, i) => {
  const city = i % 2 === 0;
  const x = Math.round(48 + ((i * 37) % 48) * 2.4 + (city ? 0 : 20));
  const noise = Math.sin(i * 12.9) * 42 + Math.cos(i * 4.7) * 24;
  return {
    x,
    y: Math.round((city ? 150 + x * 3.4 : 70 + x * 2.3) + noise) * 1000,
    label: `Home ${i + 1}`,
    group: city ? "city" : "village",
  };
});
export const homeGroups = [
  { key: "city", label: "City" },
  { key: "village", label: "Village" },
];

export const companies: ScatterPoint[] = [
  { label: "Alder", x: 4, y: 12, size: 80, group: "software" },
  { label: "Birch", x: 9, y: 21, size: 320, group: "software" },
  { label: "Cedar", x: 14, y: 17, size: 610, group: "retail" },
  { label: "Dogwood", x: 18, y: 32, size: 240, group: "software" },
  { label: "Elm", x: 23, y: 9, size: 900, group: "retail" },
  { label: "Fir", x: 27, y: 26, size: 450, group: "health" },
  { label: "Ginkgo", x: 31, y: 14, size: 150, group: "health" },
  { label: "Hazel", x: 36, y: 29, size: 720, group: "health" },
];
export const companyGroups = [
  { key: "software", label: "Software" },
  { key: "retail", label: "Retail" },
  { key: "health", label: "Health" },
];

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const busyHours: HeatmapCell[] = WEEK.flatMap((y, d) =>
  Array.from({ length: 12 }, (_, h) => ({
    x: `${8 + h}:00`,
    y,
    // Closed on Sunday morning.
    value:
      d === 6 && h < 4
        ? null
        : Math.round(
            (d > 4 ? 30 : 48) + 34 * Math.exp(-((h - (d > 4 ? 6 : 9)) ** 2) / 9) + ((d * 7 + h * 5) % 11),
          ),
  })),
);
export const changes: HeatmapCell[] = ["Shoes", "Coats", "Shirts", "Hats"].flatMap((y, r) =>
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((x, c) => ({
    x,
    y,
    value: Math.round(18 * Math.sin(r * 1.9 + c * 0.9) + (c - 2) * 2),
  })),
);

export const profitSteps: WaterfallStep[] = [
  { label: "Sales", value: 90_000 },
  { label: "Services", value: 24_000 },
  { label: "Income", total: true },
  { label: "Salaries", value: -46_000 },
  { label: "Rent", value: -12_000 },
  { label: "Marketing", value: -9_500 },
  { label: "Profit", total: true },
];

/** Trading days, so without the weekends. */
export const prices: Candle[] = Array.from({ length: 60 }, (_, i) => i)
  .filter((i) => new Date(Date.UTC(2026, 9, 1 + i)).getUTCDay() % 6 !== 0)
  .map((i) => {
    const level = (day: number) => 84 + day * 0.22 + 6 * Math.sin(day / 7) + 1.9 * Math.sin(day * 1.7);
    const [open, close] = [level(i - 1), level(i)];
    const round = (value: number) => Math.round(value * 100) / 100;
    return {
      x: new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10),
      open: round(open),
      close: round(close),
      high: round(Math.max(open, close) + 0.6 + Math.abs(Math.sin(i * 3.3))),
      low: round(Math.min(open, close) - 0.5 - Math.abs(Math.cos(i * 2.7))),
      volume: Math.round(1200 + 900 * Math.abs(Math.sin(i * 1.3)) + (i % 5) * 160),
    };
  });

export const goals: BulletItem[] = [
  { label: "Revenue", value: 268, target: 250, ranges: [150, 225, 300] },
  { label: "Profit", value: 84, target: 95, ranges: [60, 90, 120] },
  { label: "New customers", value: 172, target: 200, ranges: [100, 175, 250] },
];

/** Response times in ms, with a few slow ones. */
export const responseTimes: BoxPlotItem[] = [
  ["Search", 120, 34],
  ["Checkout", 210, 58],
  ["Login", 90, 18],
  ["Reports", 260, 80],
].map(([label, middle, spread]) => ({
  label: String(label),
  values: Array.from({ length: 40 }, (_, i) =>
    Math.round(
      Number(middle) +
        Number(spread) * (Math.sin(i * 7.3) + Math.sin(i * 2.9)) +
        (i % 19 === 0 ? Number(spread) * 4 : 0),
    ),
  ),
}));

/** Controls that every chart has. */
/** Growth per month: red when it is less than nothing. */
export const changePerMonth = [
  { month: "Jan", change: 4.2 },
  { month: "Feb", change: -1.8 },
  { month: "Mar", change: 2.6 },
  { month: "Apr", change: -3.1 },
  { month: "May", change: 5.4 },
  { month: "Jun", change: 1.2 },
];
export const changeSeries: ChartSeriesInput[] = [
  { key: "change", label: "Growth in %", colorBy: (value) => (value < 0 ? "danger" : "success") },
];
/** One bar that stands out. */
export const bestMonth: ChartSeriesInput[] = [
  {
    key: "revenue",
    label: "Revenue",
    color: "neutral",
    colorBy: (_, row) => ("month" in row && row.month === "Aug" ? "primary" : undefined),
  },
];

export const CHART_ARG_TYPES = {
  legend: { control: "select", options: CHART_LEGENDS },
  height: { control: { type: "range", min: 120, max: 600, step: 10 } },
} as const;
export const CHART_ARGS = {
  height: 280,
  legend: "auto",
  patterns: false,
  tooltip: true,
  bordered: false,
  showLabel: true,
  tableButton: false,
} as const;

export interface ChartStoryArgs {
  label: string;
  height: number;
  legend: ChartLegend;
  patterns: boolean;
  tooltip: boolean;
  bordered: boolean;
  showLabel: boolean;
  tableButton: boolean;
}
