import type {
  BankAccount,
  ExchangeRates,
  Payee,
  RateTickerItem,
  SpendingItem,
  TrailEntry,
  Transaction,
} from "@nexa-ui/core";

/** Data for the stories. Made up, and the same in React and Angular. Not part of the package. */

/** The day that is "Today" in the examples. */
export const TODAY = "2026-12-24";
/** From the public list of example IBANs. */
export const IBAN = "NL91ABNA0417164300";
/** A public test number, for no real card. */
export const TEST_CARD = "4242424242424242";
export const RATES: ExchangeRates = {
  EUR: 1,
  USD: 1.0842,
  GBP: 0.8517,
  JPY: 163.25,
  KES: 140.1,
  CHF: 0.9421,
};

export const ACCOUNTS: BankAccount[] = [
  { id: "daily", name: "Daily account", number: IBAN, balance: 2480.35, currency: "EUR", kind: "current" },
  {
    id: "savings",
    name: "Holiday savings",
    number: "NL02ABNA0123456789",
    balance: 8150,
    currency: "EUR",
    kind: "savings",
  },
  {
    id: "dollars",
    name: "Dollar account",
    number: "GB29NWBK60161331926819",
    balance: 640.2,
    available: 600,
    currency: "USD",
    kind: "current",
  },
];
export const PAYEES: Payee[] = [
  {
    id: "ada",
    name: "Ada Lovelace",
    number: "GB29NWBK60161331926819",
    bank: "Analytical Bank",
    recent: true,
  },
  {
    id: "grace",
    name: "Grace Hopper",
    number: "DE89370400440532013000",
    bank: "Compiler Bank",
    recent: true,
  },
  { id: "linus", name: "Linus Berg", number: "SE4550000000058398257466", bank: "Kernel Bank", recent: true },
  { id: "energy", name: "Green Energy Company", number: "BE68539007547034", bank: "River Bank" },
];
export const TRANSACTIONS: Transaction[] = [
  {
    id: "t1",
    title: "Corner Market",
    description: "Card payment",
    amount: -42.8,
    currency: "EUR",
    date: "2026-12-24T09:12",
    category: "groceries",
    status: "pending",
  },
  {
    id: "t2",
    title: "City Trains",
    description: "Ticket",
    amount: -18.5,
    currency: "EUR",
    date: "2026-12-24T07:48",
    category: "transport",
    reference: "TR-2026-88213",
  },
  {
    id: "t3",
    title: "Nexa Studio",
    description: "Salary December",
    amount: 3150,
    currency: "EUR",
    date: "2026-12-23T08:00",
    category: "salary",
    reference: "SAL-12-2026",
  },
  {
    id: "t4",
    title: "Trattoria Sole",
    amount: -64.2,
    currency: "EUR",
    date: "2026-12-23T20:31",
    category: "eating-out",
  },
  {
    id: "t5",
    title: "Rent December",
    description: "Direct debit",
    amount: -980,
    currency: "EUR",
    date: "2026-12-21T06:00",
    category: "home",
    reference: "RENT-12",
  },
  {
    id: "t6",
    title: "Pixel Shop",
    description: "Card refused",
    amount: -129,
    currency: "EUR",
    date: "2026-12-21T15:20",
    category: "shopping",
    status: "failed",
  },
];
export const SPENDING: SpendingItem[] = [
  { category: "home", amount: 980, previous: 980 },
  { category: "groceries", amount: 412.4, previous: 365 },
  { category: "eating-out", amount: 186.2, previous: 240 },
  { category: "transport", amount: 94.5, previous: 90 },
  { category: "shopping", amount: 158 },
];
export const TICKER: RateTickerItem[] = [
  {
    id: "eurusd",
    label: "EUR/USD",
    value: 1.0842,
    change: 0.32,
    history: [1.079, 1.081, 1.08, 1.083, 1.0842],
  },
  {
    id: "eurgbp",
    label: "EUR/GBP",
    value: 0.8517,
    change: -0.14,
    history: [0.854, 0.853, 0.8535, 0.852, 0.8517],
  },
  {
    id: "eurjpy",
    label: "EUR/JPY",
    value: 163.25,
    change: 0.88,
    digits: 2,
    history: [161, 161.8, 162.4, 162, 163.25],
  },
  {
    id: "nexa",
    label: "NEXA",
    value: 48.6,
    currency: "EUR",
    change: 2.15,
    history: [46, 47.2, 46.8, 48, 48.6],
  },
  {
    id: "river",
    label: "RIVER",
    value: 112.05,
    currency: "EUR",
    change: -1.02,
    history: [115, 114, 113.5, 113, 112.05],
  },
  {
    id: "eurkes",
    label: "EUR/KES",
    value: 140.1,
    change: 0,
    digits: 2,
    history: [140, 140.2, 139.9, 140, 140.1],
  },
];
export const TRAIL: TrailEntry[] = [
  { id: "1", action: "created", person: "Ada Lovelace", role: "Finance", date: "2026-12-22T09:30" },
  {
    id: "2",
    action: "changed",
    person: "Ada Lovelace",
    role: "Finance",
    date: "2026-12-22T11:05",
    note: "Corrected the invoice number.",
  },
  { id: "3", action: "checked", person: "Grace Hopper", role: "Controller", date: "2026-12-23T14:20" },
  { id: "4", action: "waiting", person: "Linus Berg", role: "Director" },
];
/** Stands in for your server. */
export const wait = (ms = 900): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** In the examples every code is right, except one that begins with a zero. */
export const isRightCode = (code: string): boolean => !code.startsWith("0");
