import type { BadgeColor } from "../badge/badge";
import { addDays, getToday, toISODate, type ISODate } from "../calendar/dates";
import type { DataTableColumn, DataTableRange } from "../data-table/types";
import type { ChartColor } from "../chart/types";
import { addMoney, formatMoney } from "./money";

export const TRANSACTION_STATUSES = ["completed", "pending", "failed", "cancelled", "refunded"] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];
export const TRANSACTION_CATEGORIES = [
  "groceries",
  "eating-out",
  "shopping",
  "transport",
  "travel",
  "home",
  "utilities",
  "health",
  "entertainment",
  "salary",
  "transfer",
  "savings",
  "cash",
  "fees",
  "other",
] as const;
export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export interface Transaction {
  id: string;
  /** "2026-12-24", or with a time: "2026-12-24T09:30". */
  date: string;
  /** Who it was with. */
  title: string;
  /** Below zero is money that goes out. */
  amount: number;
  currency: string;
  description?: string;
  /** Decides the icon and the colour. Your own names are fine too, with your own icon. */
  category?: TransactionCategory | (string & {});
  status?: TransactionStatus;
  /** Picture of the shop or person. */
  image?: string;
  reference?: string;
}

/** SVG path data (24×24, 2px stroke). */
export const TRANSACTION_ICON_PATHS: Record<TransactionCategory, string> = {
  groceries: "M3 4h2l2.5 11h10L20 7H6M9 20v.01M16 20v.01",
  "eating-out": "M6 3v7a2 2 0 0 0 4 0V3M8 12v9M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6z",
  shopping: "M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2",
  transport: "M5 16V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v9zM5 11h14M8 16l-2 4M16 16l2 4M9 13.5v.01M15 13.5v.01",
  travel:
    "M21 4c-1-1-2.5-.5-3.5.5L14 8 5 5.5 3.5 7l7 4.5L7 15l-3-.5L3 15.5l3.5 2L8.5 21l1-1L9 17l3.5-3.5 4.5 7 1.5-1.5L16 10l3.5-3.5C20.5 5.5 22 5 21 4z",
  home: "M4 11l8-7 8 7v9H4zM10 20v-5h4v5",
  utilities: "M13 3L5 14h6l-1 7 8-11h-6z",
  health: "M12 20s-8-5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15 12 20 12 20z",
  entertainment: "M4 5h16v14H4zM10 9v6l5-3z",
  salary: "M4 8h16v12H4zM9 8V5h6v3M4 13h16",
  transfer: "M4 8h15l-4-4M20 16H5l4 4",
  savings: "M12 20V10M12 10c0-4 3-6 7-6 0 4-3 6-7 6zM12 13c0-3-2-5-6-5 0 3 2 5 6 5z",
  cash: "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 12v.01M17.5 12v.01",
  fees: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5",
  other: "M6 12v.01M12 12v.01M18 12v.01",
};
export const getTransactionIconPath = (category: string | undefined): string =>
  TRANSACTION_ICON_PATHS[category as TransactionCategory] ?? TRANSACTION_ICON_PATHS.other;

const CATEGORY_COLORS: Partial<Record<string, number>> = {
  groceries: 3,
  "eating-out": 7,
  shopping: 2,
  transport: 5,
  travel: 6,
  home: 1,
  utilities: 4,
  health: 8,
  entertainment: 2,
  salary: 3,
  transfer: 5,
  savings: 6,
  cash: 4,
};
/** The CSS colour of a category: always the same one, and it follows the theme. */
export const getCategoryColor = (category: string | undefined): string => {
  const slot = CATEGORY_COLORS[category ?? ""];
  return slot ? `var(--nexa-color-chart-${slot})` : "var(--nexa-color-text-muted)";
};

export interface TransactionLabels {
  today: string;
  yesterday: string;
  /** Read before the total of a day. */
  dayTotal: string;
  empty: string;
  loading: string;
  statuses: Record<TransactionStatus, string>;
  categories: Partial<Record<string, string>>;
  // Details and receipt
  receipt: string;
  date: string;
  category: string;
  description: string;
  status: string;
  reference: string;
  copyReference: string;
  /** Below a payment that failed or was cancelled. */
  notMoved: string;
}
export const TRANSACTION_LABELS: TransactionLabels = {
  today: "Today",
  yesterday: "Yesterday",
  dayTotal: "Total of the day",
  empty: "No transactions yet",
  loading: "Loading transactions",
  statuses: {
    completed: "Completed",
    pending: "Pending",
    failed: "Failed",
    cancelled: "Cancelled",
    refunded: "Refunded",
  },
  categories: { "eating-out": "Eating out" },
  receipt: "Receipt",
  date: "Date",
  category: "Category",
  description: "Description",
  status: "Status",
  reference: "Reference",
  copyReference: "Copy the reference",
  notMoved: "No money was moved.",
};
export const TRANSACTION_STATUS_COLORS: Record<TransactionStatus, BadgeColor> = {
  completed: "success",
  pending: "warning",
  failed: "danger",
  cancelled: "neutral",
  refunded: "info",
};

export const getTransactionLabels = (labels: Partial<TransactionLabels> = {}): TransactionLabels => ({
  ...TRANSACTION_LABELS,
  ...labels,
});
export const getCategoryLabel = (category: string, labels: TransactionLabels): string =>
  labels.categories[category] ?? category.charAt(0).toUpperCase() + category.slice(1).replaceAll("-", " ");

/** The day on the clock of the person who looks. A date without a zone stays as it is. */
export function getTransactionDay(date: string): ISODate {
  return /(Z|[+-]\d{2}:?\d{2})$/.test(date) && date.includes("T")
    ? toISODate(new Date(date))
    : date.slice(0, 10);
}
/** "09:30", or an empty text without a time. */
export function getTransactionTime(date: string, locale?: string): string {
  if (!date.includes("T")) return "";
  return new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(new Date(date));
}
const dayFormat = (day: ISODate, locale: string | undefined, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

export function getDayLabel(
  day: ISODate,
  {
    locale,
    today = getToday(),
    labels,
  }: { locale?: string; today?: ISODate; labels?: Partial<TransactionLabels> } = {},
): string {
  const texts = getTransactionLabels(labels);
  if (day === today) return texts.today;
  if (day === addDays(today, -1)) return texts.yesterday;
  const sameYear = day.slice(0, 4) === today.slice(0, 4);
  return dayFormat(day, locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}
/** "24 December 2026, 09:30" */
export function getTransactionDate(date: string, locale?: string): string {
  const day = dayFormat(getTransactionDay(date), locale, { day: "numeric", month: "long", year: "numeric" });
  return [day, getTransactionTime(date, locale)].filter(Boolean).join(", ");
}

/** Was the money really moved? */
const counts = (one: Transaction) => one.status !== "failed" && one.status !== "cancelled";

export interface TransactionDay {
  day: ISODate;
  label: string;
  transactions: Transaction[];
  /** Per currency, as euros and dollars don't add up. */
  totals: { currency: string; amount: number }[];
}
/** The newest day first, and in a day the newest first. */
export function groupTransactions(
  transactions: readonly Transaction[],
  options: { locale?: string; today?: ISODate; labels?: Partial<TransactionLabels> } = {},
): TransactionDay[] {
  const days = new Map<ISODate, Transaction[]>();
  for (const one of transactions) {
    const day = getTransactionDay(one.date);
    const list = days.get(day);
    if (list) list.push(one);
    else days.set(day, [one]);
  }
  return [...days]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, list]) => {
      const real = list.filter(counts);
      const currencies = [...new Set(real.map((one) => one.currency))];
      return {
        day,
        label: getDayLabel(day, options),
        transactions: sortNewestFirst(list),
        totals: currencies.map((currency) => ({
          currency,
          amount: addMoney(
            real.filter((one) => one.currency === currency).map((one) => one.amount),
            currency,
          ),
        })),
      };
    });
}
const toMoment = (date: string) =>
  date.includes("T") ? new Date(date).getTime() : Date.parse(`${date}T00:00`);
/** Of the same moment, the one that is first in the list stays first. */
const sortNewestFirst = (list: readonly Transaction[]) =>
  [...list].sort((a, b) => toMoment(b.date) - toMoment(a.date) || 0);

// ---------- Statement ----------

export interface StatementRow extends Transaction {
  /** On the account after this one. */
  balance: number;
}
export interface Statement {
  /** The newest first. */
  rows: StatementRow[];
  opening: number;
  closing: number;
  moneyIn: number;
  /** Below zero. */
  moneyOut: number;
}
/** The balance after every transaction. Failed and cancelled ones aren't on a statement: no money moved. */
export function getStatement(
  transactions: readonly Transaction[],
  opening: number,
  currency: string,
): Statement {
  let balance = opening;
  const booked = transactions.filter(counts);
  const rows = sortNewestFirst(booked)
    .reverse()
    .map((one) => {
      balance = addMoney([balance, one.amount], currency);
      return { ...one, balance };
    })
    .reverse();
  const real = booked.map((one) => one.amount);
  return {
    rows,
    opening,
    closing: balance,
    moneyIn: addMoney(real.filter((amount) => amount > 0), currency), // prettier-ignore
    moneyOut: addMoney(real.filter((amount) => amount < 0), currency), // prettier-ignore
  };
}

export interface StatementLabels {
  title: string;
  date: string;
  description: string;
  moneyIn: string;
  moneyOut: string;
  balance: string;
  opening: string;
  closing: string;
}
export const STATEMENT_LABELS: StatementLabels = {
  title: "Statement",
  date: "Date",
  description: "Description",
  moneyIn: "Money in",
  moneyOut: "Money out",
  balance: "Balance",
  opening: "Opening balance",
  closing: "Closing balance",
};
/** Columns for a DataTable. In a CSV file they give plain numbers. */
export function getStatementColumns(
  currency: string,
  locale?: string,
  labels: Partial<StatementLabels> = {},
): DataTableColumn<StatementRow>[] {
  const texts = { ...STATEMENT_LABELS, ...labels };
  const money = (value: unknown) =>
    typeof value === "number" ? formatMoney(value, { currency, locale }) : "";
  const sum = (values: unknown[]) =>
    addMoney(
      values.filter((one): one is number => typeof one === "number"),
      currency,
    );
  return [
    {
      id: "date",
      header: texts.date,
      accessor: (row) => row.date,
      format: (value) =>
        dayFormat(getTransactionDay(String(value)), locale, {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      width: 130,
      minWidth: 120,
      searchable: false,
      filter: "date",
      filterFn: (value, filter) => {
        const { min, max } = filter as DataTableRange;
        const day = getTransactionDay(String(value));
        return (!min || day >= String(min)) && (!max || day <= String(max));
      },
    },
    {
      id: "description",
      header: texts.description,
      accessor: (row) => [row.title, row.description].filter(Boolean).join(", "),
      minWidth: 160,
      filter: "text",
      groupable: false,
    },
    {
      id: "out",
      header: texts.moneyOut,
      accessor: (row) => (row.amount < 0 ? -row.amount : null),
      format: money,
      align: "end",
      width: 130,
      searchable: false,
      filter: "number",
      groupable: false,
      aggregate: sum,
    },
    {
      id: "in",
      header: texts.moneyIn,
      accessor: (row) => (row.amount > 0 ? row.amount : null),
      format: money,
      align: "end",
      width: 130,
      searchable: false,
      filter: "number",
      groupable: false,
      aggregate: sum,
    },
    {
      id: "balance",
      header: texts.balance,
      accessor: (row) => row.balance,
      format: money,
      align: "end",
      width: 140,
      searchable: false,
      filter: "number",
      groupable: false,
    },
  ];
}

// ---------- Spending ----------

export interface SpendingItem {
  category: string;
  /** Above zero. */
  amount: number;
  /** Default: the name of the category. */
  label?: string;
  color?: ChartColor;
  /** What it was in the period before, to compare. */
  previous?: number;
}
export interface SpendingRow extends Required<Pick<SpendingItem, "category" | "amount" | "label">> {
  color: ChartColor;
  /** Part of the whole, from 0 to 1. */
  share: number;
  /** In whole percents, compared to the period before. */
  change: number | null;
}
/** What was spent per category. Money that comes in doesn't count, except refunds you mark as such. */
export function getSpendingByCategory(transactions: readonly Transaction[]): SpendingItem[] {
  const sums = new Map<string, { amounts: number[]; currency: string }>();
  for (const one of transactions) {
    if (!counts(one) || (one.amount > 0 && one.status !== "refunded")) continue;
    const category = one.category ?? "other";
    const entry = sums.get(category) ?? { amounts: [], currency: one.currency };
    entry.amounts.push(-one.amount);
    sums.set(category, entry);
  }
  return [...sums]
    .map(([category, { amounts, currency }]) => ({ category, amount: addMoney(amounts, currency) }))
    .filter((one) => one.amount > 0);
}
/** The largest first. */
export function getSpendingRows(
  items: readonly SpendingItem[],
  currency: string,
  labels: Partial<TransactionLabels> = {},
): { rows: SpendingRow[]; total: number } {
  const texts = getTransactionLabels(labels);
  const total = addMoney(items.map((one) => one.amount), currency); // prettier-ignore
  const sorted = [...items].sort((a, b) => b.amount - a.amount);
  return {
    total,
    rows: sorted.map((one, i) => ({
      category: one.category,
      amount: one.amount,
      label: one.label ?? getCategoryLabel(one.category, texts),
      // By place, so that no two neighbours get the same one.
      color: one.color ?? (i < 8 ? i + 1 : "neutral"),
      share: total ? one.amount / total : 0,
      change: one.previous ? Math.round(((one.amount - one.previous) / one.previous) * 100) : null,
    })),
  };
}
export const getSwatchColor = (color: ChartColor): string =>
  typeof color === "number"
    ? `var(--nexa-color-chart-${((color - 1) % 8) + 1})`
    : color === "neutral"
      ? "var(--nexa-color-text-muted)"
      : /^(primary|accent|success|warning|danger|info)$/.test(color)
        ? `var(--nexa-color-${color})`
        : color;

export interface SpendingLabels {
  spent: string;
  more: string;
  less: string;
  empty: string;
}
export const SPENDING_LABELS: SpendingLabels = {
  spent: "Spent",
  more: "more than before",
  less: "less than before",
  empty: "Nothing spent yet",
};

// ---------- Budgets ----------

export type BudgetState = "ok" | "near" | "over";
export interface BudgetLabels {
  left: (amount: string) => string;
  over: (amount: string) => string;
  of: (spent: string, limit: string) => string;
  near: string;
  /** Read for the small mark. */
  pace: (percent: string) => string;
}
export const BUDGET_LABELS: BudgetLabels = {
  left: (amount) => `${amount} left`,
  over: (amount) => `${amount} over`,
  of: (spent, limit) => `${spent} of ${limit}`,
  near: "Almost used up",
  pace: (percent) => `${percent} of the time has passed`,
};
export interface BudgetInput {
  spent: number;
  limit: number;
  currency: string;
  /** From this part on it turns orange: 0.8 is 80%. */
  warnAt?: number;
  /** How much of the week or month is over, from 0 to 1. Shows a mark to compare with. */
  elapsed?: number;
  locale?: string;
  /** €1.2K in place of €1,200. */
  shortAmounts?: boolean;
  /** Letter of a short amount: K and M, or with `false` k and m. */
  uppercase?: boolean;
}
export function getBudget(input: BudgetInput, labels: Partial<BudgetLabels> = {}) {
  const { spent, limit, currency, warnAt = 0.8, elapsed, locale, shortAmounts, uppercase } = input;
  const texts = { ...BUDGET_LABELS, ...labels };
  const part = limit > 0 ? spent / limit : spent > 0 ? Infinity : 0;
  const state: BudgetState = part > 1 ? "over" : part >= warnAt ? "near" : "ok";
  const left = addMoney([limit, -spent], currency);
  const money = (value: number) =>
    formatMoney(value, { currency, locale, decimals: "auto", compact: shortAmounts, uppercase });
  const status = left < 0 ? texts.over(money(-left)) : texts.left(money(left));
  const passed =
    elapsed === undefined
      ? null
      : new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(elapsed);
  return {
    state,
    left,
    /** Width of the bar, from 0 to 100. */
    percent: Math.min(100, Math.max(0, part * 100)),
    /** Place of the mark, from 0 to 100. */
    mark: elapsed === undefined ? null : Math.min(100, Math.max(0, elapsed * 100)),
    status,
    amounts: texts.of(money(spent), money(limit)),
    /** For screen readers. */
    spoken: [
      texts.of(money(spent), money(limit)),
      status,
      state === "near" && texts.near,
      passed && texts.pace(passed),
    ]
      .filter(Boolean)
      .join(", "),
  };
}
