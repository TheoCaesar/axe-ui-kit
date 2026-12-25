import type { DataTableColumn } from "../data-table/types";
import { addMoney, formatMoney, roundMoney } from "./money";

export const LOAN_TYPES = ["annuity", "linear"] as const;
/** "annuity": the same amount every month. "linear": the same repayment every month, so it gets cheaper. */
export type LoanType = (typeof LOAN_TYPES)[number];

export interface LoanInput {
  amount: number;
  /** Interest per year in percent: 4.5. */
  rate: number;
  months: number;
  type?: LoanType;
  currency: string;
  /** Paid on top, every month. */
  extra?: number;
}
export interface LoanRow {
  /** The month, or the year in a table per year. Starts at 1. */
  period: number;
  payment: number;
  interest: number;
  principal: number;
  /** Still to pay after this. */
  balance: number;
}
export interface Loan {
  rows: LoanRow[];
  /** The first month. */
  payment: number;
  interest: number;
  total: number;
  months: number;
}

/** Every month is rounded to a whole cent, and the last one takes what is left. As on paper. */
export function calculateLoan(input: LoanInput): Loan {
  const { currency, type = "annuity", extra = 0 } = input;
  const round = (value: number) => roundMoney(value, currency);
  const amount = Math.max(0, round(input.amount));
  const months = Math.max(1, Math.round(input.months));
  const rate = Math.max(0, input.rate) / 1200;
  const fixed = round(rate === 0 ? amount / months : (amount * rate) / (1 - (1 + rate) ** -months));
  const rows: LoanRow[] = [];
  let balance = amount;
  for (let period = 1; period <= months && balance > 0; period++) {
    const interest = round(balance * rate);
    const planned = (type === "linear" ? round(amount / months) : fixed - interest) + extra;
    const principal = period === months ? balance : round(Math.min(balance, Math.max(0, planned)));
    balance = addMoney([balance, -principal], currency);
    rows.push({ period, payment: addMoney([interest, principal], currency), interest, principal, balance });
  }
  const interest = addMoney(rows.map((row) => row.interest), currency); // prettier-ignore
  return {
    rows,
    payment: rows[0]?.payment ?? 0,
    interest,
    total: addMoney([amount, interest], currency),
    months: rows.length,
  };
}

/** The same rows, added up per year. */
export function getLoanYears(loan: Loan, currency: string): LoanRow[] {
  const years: LoanRow[] = [];
  for (let i = 0; i < loan.rows.length; i += 12) {
    const part = loan.rows.slice(i, i + 12);
    const sum = (key: "payment" | "interest" | "principal") => addMoney(part.map((row) => row[key]), currency); // prettier-ignore
    years.push({
      period: i / 12 + 1,
      payment: sum("payment"),
      interest: sum("interest"),
      principal: sum("principal"),
      balance: part.at(-1)!.balance,
    });
  }
  return years;
}

export interface LoanValue {
  amount: number;
  rate: number;
  /** In months. */
  months: number;
  type: LoanType;
}
export const LOAN_VALUE: LoanValue = { amount: 10_000, rate: 5, months: 60, type: "annuity" };
/** What people can choose. */
export interface LoanLimits {
  minAmount: number;
  maxAmount: number;
  amountStep: number;
  minRate: number;
  maxRate: number;
  rateStep: number;
  minMonths: number;
  maxMonths: number;
  monthStep: number;
}
export const LOAN_LIMITS: LoanLimits = {
  minAmount: 1000,
  maxAmount: 50_000,
  amountStep: 500,
  minRate: 0,
  maxRate: 15,
  rateStep: 0.1,
  minMonths: 12,
  maxMonths: 120,
  monthStep: 12,
};
export interface LoanLabels {
  title: string;
  amount: string;
  rate: string;
  term: string;
  type: string;
  types: Record<LoanType, string>;
  payment: string;
  firstPayment: string;
  /** The part of a payment that is interest. */
  interestPart: string;
  interest: string;
  total: string;
  chart: string;
  schedule: string;
  showSchedule: string;
  hideSchedule: string;
  perYear: string;
  perMonth: string;
  month: string;
  year: string;
  paid: string;
  principal: string;
  left: string;
  note: string;
}
export const LOAN_LABELS: LoanLabels = {
  title: "Loan calculator",
  amount: "Amount",
  rate: "Interest per year",
  term: "Term",
  type: "How to repay",
  types: { annuity: "Same amount every month", linear: "Less every month" },
  payment: "Per month",
  firstPayment: "First month",
  interestPart: "Interest",
  interest: "Total interest",
  total: "Total to pay",
  chart: "Repayment and interest per year",
  schedule: "Repayment table",
  showSchedule: "Show the repayment table",
  hideSchedule: "Hide the repayment table",
  perYear: "Per year",
  perMonth: "Per month",
  month: "Month",
  year: "Year",
  paid: "Payment",
  principal: "Repayment",
  left: "Still to pay",
  note: "This is a calculation, not an offer.",
};
/** "5 years", "1 year and 6 months" */
export function formatTerm(months: number, locale?: string): string {
  const unit = (value: number, name: "year" | "month") =>
    new Intl.NumberFormat(locale, { style: "unit", unit: name, unitDisplay: "long" }).format(value);
  const [years, rest] = [Math.floor(months / 12), months % 12];
  const parts = [years > 0 && unit(years, "year"), (rest > 0 || years === 0) && unit(rest, "month")];
  return new Intl.ListFormat(locale, { type: "conjunction" }).format(parts.filter((one) => one !== false));
}
export const formatRate = (rate: number, locale?: string): string =>
  new Intl.NumberFormat(locale, {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(rate / 100);

export function getLoanColumns(
  per: "year" | "month",
  currency: string,
  locale?: string,
  labels: Partial<LoanLabels> = {},
): DataTableColumn<LoanRow>[] {
  const texts = { ...LOAN_LABELS, ...labels };
  const money = (id: "payment" | "principal" | "interest" | "balance", header: string) => ({
    id,
    header,
    accessor: (row: LoanRow) => row[id],
    format: (value: unknown) => formatMoney(Number(value), { currency, locale }),
    align: "end" as const,
    minWidth: 110,
  });
  return [
    {
      id: "period",
      header: per === "year" ? texts.year : texts.month,
      accessor: (row) => row.period,
      width: 90,
    },
    money("payment", texts.paid),
    money("principal", texts.principal),
    money("interest", texts.interestPart),
    money("balance", texts.left),
  ];
}
