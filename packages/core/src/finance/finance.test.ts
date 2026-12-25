import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getCurrencyContinent,
  type CardNetwork,
  type CurrencyGroup,
  EMPTY_CARD,
  EMPTY_TRANSFER,
  FLAG_COUNTRIES,
  addMoney,
  calculateLoan,
  checkTransfer,
  cleanAccountInput,
  cleanExpiry,
  cleanTyped,
  formatExpiry,
  createSessionTimer,
  formatCardNumber,
  formatMoney,
  formatTerm,
  getAccountNumberError,
  getAccountOptions,
  getAmountView,
  getBankCard,
  getBudget,
  getCardErrors,
  getCardNetwork,
  getCurrencyOptions,
  getExchangeRate,
  getFlagShapes,
  getFormattedCaret,
  getIbanProblem,
  getLoanYears,
  getMaskedNumber,
  getNextPin,
  getPayeeOptions,
  getPinKeys,
  getRateTickerItem,
  getReadPart,
  getSamePerson,
  getSparkline,
  getSparklineText,
  getSpendingByCategory,
  getSpendingRows,
  getStatement,
  groupTransactions,
  isIdentityStepDone,
  isValidIban,
  maskNumber,
  passesLuhn,
  roundMoney,
  type Transaction,
} from "./index";

const eur = { currency: "EUR", locale: "en" };

describe("money", () => {
  it("writes amounts with the decimals of the currency", () => {
    expect(formatMoney(1234.5, eur)).toBe("€1,234.50");
    expect(formatMoney(1234.5, { currency: "JPY", locale: "en" })).toBe("¥1,235");
    expect(formatMoney(1.5, { currency: "KWD", locale: "en" })).toMatch(/1\.500$/);
    expect(formatMoney(1234.5, { currency: "EUR", locale: "nl" })).toMatch(/^€\s1\.234,50$/);
  });
  it("has four ways to show the sign", () => {
    expect(formatMoney(-5, eur)).toBe("−€5.00");
    expect(formatMoney(5, { ...eur, sign: "always" })).toBe("+€5.00");
    expect(formatMoney(0, { ...eur, sign: "always" })).toBe("€0.00");
    expect(formatMoney(-5, { ...eur, sign: "never" })).toBe("€5.00");
    expect(formatMoney(-5, { ...eur, sign: "accounting" })).toBe("(€5.00)");
  });
  it("leaves decimals out when asked", () => {
    expect(formatMoney(5, { ...eur, decimals: "auto" })).toBe("€5");
    expect(formatMoney(5.5, { ...eur, decimals: "auto" })).toBe("€5.50");
    expect(formatMoney(5.5, { ...eur, decimals: "never" })).toBe("€6");
    expect(formatMoney(1_250_000, { ...eur, compact: true })).toBe("€1.3M");
  });
  it("adds up without the mistakes of a computer", () => {
    expect(addMoney([0.1, 0.2], "EUR")).toBe(0.3);
    expect(addMoney(Array.from({ length: 1000 }, () => 0.01), "EUR")).toBe(10); // prettier-ignore
    expect(roundMoney(1.005, "EUR")).toBe(1.01);
    expect(roundMoney(-1.005, "EUR")).toBe(-1.01);
    expect(Object.is(roundMoney(-0.001, "EUR"), 0)).toBe(true);
  });
  it("hides an amount, also from screen readers", () => {
    const view = getAmountView(1234.5, eur, { hidden: true, color: "both" });
    expect(JSON.stringify(view)).not.toContain("1,234");
    expect(view.text).toBe("Hidden amount");
    expect(view.className).not.toContain("positive");
  });
  it("colours income, and what goes out only when asked", () => {
    expect(getAmountView(5, eur, { color: "income" }).className).toContain("--positive");
    expect(getAmountView(-5, eur, { color: "income" }).className).not.toContain("--negative");
    expect(getAmountView(-5, eur, { color: "both" }).className).toContain("--negative");
  });
  it("writes the letter of a short amount large or small, but leaves words alone", () => {
    const short = (value: number, uppercase?: boolean, locale = "en") =>
      formatMoney(value, { currency: "EUR", locale, compact: true, uppercase });
    expect(short(1_250_000, false)).toBe("€1.3m");
    expect(short(3400, false)).toBe("€3.4k");
    expect(short(3400, true)).toBe("€3.4K");
    expect(short(1_250_000, true, "de")).toContain("Mio.");
  });
  it("puts currencies in groups when the list is long", () => {
    const groups = (groupBy?: CurrencyGroup) => [
      ...new Set(getCurrencyOptions(undefined, "en", { groupBy }).map((one) => one.group)),
    ];
    expect(groups()).toEqual(["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]);
    expect(groups("major")).toEqual(["Major currencies", "Other currencies"]);
    expect(groups("letter").slice(0, 3)).toEqual(["A", "B", "C"]);
    expect(groups("none")).toEqual([undefined]);
    expect(getCurrencyOptions(["USD", "EUR"], "en").map((one) => one.value)).toEqual(["USD", "EUR"]);
    expect(getCurrencyOptions(["KES"], "en")[0]!.keywords).toContain("Africa");
    expect(getCurrencyContinent("XOF")).toBe("africa");
    const dutch = getCurrencyOptions(["EUR"], "nl", { groupBy: "continent", labels: { europe: "Europa" } });
    expect(dutch[0]!.group).toBe("Europa");
  });
  it("draws a card with a network it doesn't know", () => {
    expect(getBankCard({ number: "4242", network: "0" as CardNetwork }).label).toBe("Card ending in 4242");
  });
  it("knows the currencies and goes through the base for a rate", () => {
    const [euro, franc] = getCurrencyOptions(["EUR", "XOF"], "en");
    expect(euro).toMatchObject({ value: "EUR", description: "Euro", symbol: "€", country: "EU" });
    expect(franc!.country).toBe("SN");
    const rates = { EUR: 1, USD: 1.25, GBP: 0.8 };
    expect(getExchangeRate(rates, "USD", "GBP")).toBeCloseTo(0.64);
    expect(getExchangeRate(rates, "USD", "CHF")).toBeNull();
  });
});

describe("flags", () => {
  it("draws every flag with real numbers", () => {
    for (const code of FLAG_COUNTRIES) {
      const shapes = getFlagShapes(code)!;
      expect(shapes.length, code).toBeGreaterThan(1);
      for (const shape of shapes) expect(shape.d, code).not.toMatch(/NaN|undefined|Infinity/);
    }
    expect(getFlagShapes("nl")).toEqual(getFlagShapes("NL"));
    expect(getFlagShapes("ZZ")).toBeNull();
  });
  it("has one for every common currency but two", () => {
    const without = getCurrencyOptions(undefined, "en").filter((one) => !getFlagShapes(one.country));
    // Arabic text and coats of arms don't fit in a drawing this small.
    expect(without.map((one) => one.value)).toEqual(["SAR"]);
  });
});

describe("account numbers", () => {
  it("finds mistakes in an IBAN", () => {
    for (const iban of ["NL91 ABNA 0417 1643 00", "GB29NWBK60161331926819", "de89 3704 0044 0532 0130 00"])
      expect(isValidIban(iban), iban).toBe(true);
    expect(getIbanProblem("NL91 ABNA 0417 1643 01")).toBe("checksum");
    expect(getIbanProblem("NL91 ABNA 0417 1643")).toBe("short");
    expect(getIbanProblem("ZZ91 ABNA")).toBe("country");
    expect(getIbanProblem("")).toBe("empty");
  });
  it("doesn't let you type more than there can be", () => {
    expect(cleanAccountInput("nl91 abna 0417 1643 00 999")).toBe("NL91ABNA0417164300");
    expect(cleanAccountInput("12-34 x 5678", { type: "account", digits: 6 })).toBe("123456");
  });
  it("explains what is wrong", () => {
    expect(getAccountNumberError("NL91ABNA0417164300")).toBeNull();
    expect(getAccountNumberError("NL91ABNA0417164300", { countries: ["BE"] })).toMatch(/country/);
    expect(getAccountNumberError("1234", { type: "account", digits: 10 })).toMatch(/short/);
    expect(getAccountNumberError("")).toBeNull();
  });
  it("hides all but the end", () => {
    expect(maskNumber("4242424242424242")).toBe("•••• •••• •••• 4242");
    expect(maskNumber("NL91ABNA0417164300", { visibleStart: 2 })).toBe("NL•• •••• •••• ••43 00");
    expect(maskNumber("NL91ABNA0417164300", { short: true })).toBe("•• 4300");
    const hidden = getMaskedNumber("NL91ABNA0417164300", false);
    expect(hidden.spoken).toBe("Number ending in 4300");
    expect(JSON.stringify(hidden)).not.toContain("ABNA");
    expect(getMaskedNumber("NL91ABNA0417164300", true).text).toBe("NL91 ABNA 0417 1643 00");
  });
});

describe("cards", () => {
  it("knows the network", () => {
    expect(getCardNetwork("4")).toBe("visa");
    expect(getCardNetwork("5555")).toBe("mastercard");
    expect(getCardNetwork("2221")).toBe("mastercard");
    expect(getCardNetwork("37")).toBe("amex");
    expect(getCardNetwork("506099")).toBe("verve");
    expect(getCardNetwork("6011")).toBe("discover");
    expect(getCardNetwork("9")).toBeNull();
  });
  it("groups as on the card", () => {
    expect(formatCardNumber("4242424242424242")).toBe("4242 4242 4242 4242");
    expect(formatCardNumber("378282246310005")).toBe("3782 822463 10005");
  });
  it("reads a date in many forms", () => {
    expect(["0528", "05/28", "5/28", "05 / 2028", "528"].map(cleanExpiry)).toEqual(Array(5).fill("0528"));
    expect(cleanExpiry("1")).toBe("1");
    expect(cleanExpiry("12")).toBe("12");
    expect(["1", "12", "05", "122"].map(formatExpiry)).toEqual(["1", "12/", "05/", "12/2"]);
    // The slash is there already, but typing it is fine too.
    expect([cleanExpiry("12//"), cleanExpiry("1/"), cleanExpiry("0/")]).toEqual(["12", "01", "0"]);
    expect(cleanTyped("12", "12/", cleanExpiry, true)).toBe("1");
    expect(cleanTyped("1/", "12/", cleanExpiry, true)).toBe("1");
    expect(cleanTyped("1/", "1", cleanExpiry, false)).toBe("01");
    expect(getFormattedCaret("12/", 3, "12/", true)).toBe(3);
    expect(cleanTyped("12/2", "12/28", cleanExpiry, true)).toBe("122");
  });
  it("checks everything", () => {
    const now = new Date(2026, 11, 24);
    const good = { ...EMPTY_CARD, number: "4242424242424242", expiry: "1226", cvc: "123" };
    expect(passesLuhn(good.number)).toBe(true);
    expect(getCardErrors(good, {}, {}, now)).toEqual({});
    expect(getCardErrors({ ...good, expiry: "1126" }, {}, {}, now).expiry).toMatch(/expired/);
    expect(getCardErrors({ ...good, expiry: "1326" }, {}, {}, now).expiry).toMatch(/month/);
    expect(getCardErrors({ ...good, number: "4242424242424241" }, {}, {}, now).number).toBeDefined();
    expect(getCardErrors(good, { networks: ["amex"] }, {}, now).number).toMatch(/kind of card/);
    expect(Object.keys(getCardErrors(EMPTY_CARD, { showName: true }, {}, now))).toHaveLength(4);
  });
  it("keeps the cursor in its place", () => {
    // Typing the fifth digit jumps over the new space.
    expect(getFormattedCaret("42424", 5, "4242 4", false)).toBe(6);
    // A digit in the middle.
    expect(getFormattedCaret("4249 2424", 4, "4249 2424", false)).toBe(5);
    // Removing a digit stays before the space.
    expect(getFormattedCaret("4242 ", 4, "4242", true)).toBe(4);
    expect(getFormattedCaret("424 2424", 3, "4242 424", true)).toBe(3);
  });
  it("never gives away what is hidden", () => {
    const view = getBankCard({ number: "4242424242424242", cvc: "987", expiry: "0528" });
    expect(view.number).toBe("•••• •••• •••• 4242");
    expect(view.cvc).toBe("•••");
    expect(view.expiry).toBe("05/28");
    expect(view.label).toBe("Visa ending in 4242");
    expect(getBankCard({ number: "4242", revealed: true }).number).toBe("•••• •••• •••• 4242");
    expect(getBankCard({ number: "378282246310005" }).number).toBe("•••• •••••• •0005");
  });
});

const list: Transaction[] = [
  {
    id: "a",
    date: "2026-12-24T09:30",
    title: "Bakery",
    amount: -4.1,
    currency: "EUR",
    category: "groceries",
  },
  {
    id: "b",
    date: "2026-12-24T18:00",
    title: "Cinema",
    amount: -12.2,
    currency: "EUR",
    category: "entertainment",
  },
  { id: "c", date: "2026-12-23", title: "Salary", amount: 2500, currency: "EUR", category: "salary" },
  {
    id: "d",
    date: "2026-12-23",
    title: "Shop",
    amount: -80,
    currency: "EUR",
    status: "failed",
    category: "shopping",
  },
  { id: "e", date: "2025-12-01", title: "Trip", amount: -20, currency: "USD", category: "travel" },
];

describe("transactions", () => {
  it("groups by day, the newest first", () => {
    const days = groupTransactions(list, { locale: "en", today: "2026-12-24" });
    expect(days.map((day) => day.label)).toEqual(["Today", "Yesterday", "Monday, December 1, 2025"]);
    expect(days[0]!.transactions.map((one) => one.id)).toEqual(["b", "a"]);
    expect(days[0]!.totals).toEqual([{ currency: "EUR", amount: -16.3 }]);
    // The payment that failed moved no money.
    expect(days[1]!.totals).toEqual([{ currency: "EUR", amount: 2500 }]);
  });
  it("calculates the balance after each one", () => {
    const statement = getStatement(list.slice(0, 4), 100, "EUR");
    expect(statement.rows.map((row) => [row.id, row.balance])).toEqual([
      ["b", 2583.7],
      ["a", 2595.9],
      ["c", 2600],
    ]);
    expect(statement).toMatchObject({ opening: 100, closing: 2583.7, moneyIn: 2500, moneyOut: -16.3 });
  });
  it("adds up spending, without income and failed payments", () => {
    const items = getSpendingByCategory(list.slice(0, 4));
    expect(items).toEqual([
      { category: "groceries", amount: 4.1 },
      { category: "entertainment", amount: 12.2 },
    ]);
    const { rows, total } = getSpendingRows(
      [...items, { category: "eating-out", amount: 3.7, previous: 7.4 }],
      "EUR",
    );
    expect(total).toBe(20);
    expect(rows[0]).toMatchObject({ label: "Entertainment", share: 0.61, change: null });
    expect(rows[2]).toMatchObject({ label: "Eating out", change: -50 });
  });
  it("tells how a budget is doing", () => {
    const budget = (spent: number) =>
      getBudget({ spent, limit: 100, currency: "EUR", locale: "en", elapsed: 0.5 });
    expect(budget(40)).toMatchObject({ state: "ok", percent: 40, status: "€60 left", mark: 50 });
    expect(budget(80).state).toBe("near");
    expect(budget(100).state).toBe("near");
    expect(budget(120)).toMatchObject({ state: "over", percent: 100, status: "€20 over" });
    expect(getBudget({ spent: 1, limit: 0, currency: "EUR" }).state).toBe("over");
  });
});

describe("loans", () => {
  const loan = { amount: 10_000, rate: 5, months: 60, currency: "EUR" };
  it("ends at exactly zero", () => {
    for (const type of ["annuity", "linear"] as const) {
      for (const rate of [0, 0.1, 5, 14.9]) {
        const { rows, total, interest } = calculateLoan({ ...loan, type, rate });
        expect(rows).toHaveLength(60);
        expect(rows.at(-1)!.balance).toBe(0);
        expect(addMoney(rows.map((row) => row.payment), "EUR")).toBe(total); // prettier-ignore
        expect(addMoney(rows.map((row) => row.principal), "EUR")).toBe(10_000); // prettier-ignore
        expect(interest).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it("knows the usual monthly payment", () => {
    // 10,000 at 5% in 60 months, by the formula: 188.71.
    expect(calculateLoan(loan).payment).toBe(188.71);
    expect(calculateLoan({ ...loan, type: "linear" }).payment).toBe(208.34);
  });
  it("is done sooner when more is paid", () => {
    const faster = calculateLoan({ ...loan, extra: 100 });
    expect(faster.months).toBeLessThan(45);
    expect(faster.interest).toBeLessThan(calculateLoan(loan).interest);
    expect(faster.rows.at(-1)!.balance).toBe(0);
  });
  it("adds up per year", () => {
    const years = getLoanYears(calculateLoan(loan), "EUR");
    expect(years).toHaveLength(5);
    expect(years.at(-1)!.balance).toBe(0);
    expect(formatTerm(18, "en")).toBe("1 year and 6 months");
    expect(formatTerm(60, "en")).toBe("5 years");
  });
});

describe("small lines and rates", () => {
  it("draws inside its box", () => {
    for (const variant of ["line", "area", "bars"] as const) {
      const view = getSparkline([3, -1, 4, 1, 5], { variant, dot: true, baseline: 2 });
      expect(JSON.stringify(view)).not.toMatch(/NaN|null/);
    }
    expect(getSparkline([1, 2]).trend).toBe("up");
    expect(getSparkline([1, 2], { goodWhen: "down" }).color).toContain("danger");
    expect(getSparkline([]).line).toBe("");
    expect(getSparkline([5]).line).toBe("M0 16L100 16");
    expect(getSparklineText([2, 9, 1, 4])).toBe("From 2 to 4, lowest 1, highest 9");
  });
  it("writes a rate and its change", () => {
    expect(getRateTickerItem({ id: "a", label: "EUR/USD", value: 1.0825, change: -0.2 }, "en")).toEqual({
      trend: "down",
      value: "1.0825",
      change: "0.20%",
      arrow: "▼",
      direction: "Down",
    });
    expect(getRateTickerItem({ id: "a", label: "NEXA", value: 12, currency: "EUR" }, "en").value).toBe(
      "€12.00",
    );
  });
});

describe("accounts and transfers", () => {
  const accounts = [
    {
      id: "daily",
      name: "Daily",
      number: "NL91ABNA0417164300",
      balance: 50,
      available: 150,
      currency: "EUR",
    },
    { id: "save", name: "Savings", balance: 20, currency: "EUR" },
  ];
  const payees = [
    { id: "ada", name: "Ada", number: "GB29NWBK60161331926819" },
    { id: "bo", name: "Bo", number: "DE89370400440532013000", recent: true },
  ];
  const draft = { ...EMPTY_TRANSFER, from: "daily", to: "ada", amount: 100 };

  it("switches off accounts with too little", () => {
    const [daily, save] = getAccountOptions(accounts, { amount: 100, locale: "en" });
    expect(daily).toMatchObject({ disabled: false, description: "•• 4300", balance: "€150.00" });
    expect(save).toMatchObject({ disabled: true, description: "Not enough money" });
  });
  it("puts recent people first", () => {
    expect(getPayeeOptions(payees).map((one) => [one.label, one.group])).toEqual([
      ["Bo", "Recent"],
      ["Ada", "Everyone"],
    ]);
  });
  it("checks a transfer, with its costs", () => {
    const rules = { accounts, payees, locale: "en" };
    expect(checkTransfer(draft, rules).transfer).toMatchObject({ amount: 100, currency: "EUR", fee: 0 });
    expect(Object.keys(checkTransfer(EMPTY_TRANSFER, rules).errors)).toEqual(["from", "to", "amount"]);
    expect(checkTransfer({ ...draft, amount: 150 }, { ...rules, getFee: () => 1 }).errors.amount).toMatch(
      /enough/,
    );
    expect(checkTransfer(draft, { ...rules, max: 50 }).errors.amount).toContain("€50.00");
    expect(checkTransfer({ ...draft, amount: -5 }, rules).transfer).toBeNull();
  });
});

describe("safety", () => {
  it("handles the keys of a PIN", () => {
    expect(getNextPin("12", "3", 4)).toBe("123");
    expect(getNextPin("1234", "5", 4)).toBeNull();
    expect(getNextPin("12", "Backspace", 4)).toBe("1");
    expect(getNextPin("", "a", 4)).toBeNull();
    expect([...getPinKeys(true)].sort()).toEqual([...getPinKeys()].sort());
    expect(getPinKeys(true, () => 0)).not.toEqual(getPinKeys());
  });
  it("sees who approved their own work", () => {
    const by = (action: "created" | "approved" | "waiting", person: string) => ({
      id: action,
      action,
      person,
    });
    expect(getSamePerson([by("created", "Ada"), by("approved", "Bo")])).toBeNull();
    expect(getSamePerson([by("created", "Ada"), by("approved", "Ada")])).toBe("Ada");
    expect(getSamePerson([by("created", "Ada"), by("waiting", "Ada")])).toBeNull();
  });
  it("knows when a text was read", () => {
    expect(getReadPart({ scrollTop: 0, scrollHeight: 100, clientHeight: 100 })).toBe(1);
    expect(getReadPart({ scrollTop: 50, scrollHeight: 200, clientHeight: 100 })).toBe(0.5);
    expect(getReadPart({ scrollTop: 97.5, scrollHeight: 200, clientHeight: 100 })).toBe(1);
  });
  it("asks for both sides when a document has two", () => {
    const files = { front: {}, back: null, selfie: null };
    expect(isIdentityStepDone("upload", { id: "a", label: "A", sides: 1 }, files)).toBe(true);
    expect(isIdentityStepDone("upload", { id: "a", label: "A", sides: 2 }, files)).toBe(false);
  });
});

describe("session timer", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const setup = () => {
    const onChange = vi.fn();
    const onTimeout = vi.fn();
    const timer = createSessionTimer({ timeout: 60_000, warning: 20_000, onChange, onTimeout });
    timer.start();
    return { timer, onChange, onTimeout };
  };

  it("warns, counts down and ends", () => {
    const { onChange, onTimeout } = setup();
    vi.advanceTimersByTime(39_000);
    expect(onChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2_000);
    expect(onChange).toHaveBeenCalledWith(20);
    vi.advanceTimersByTime(20_000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
  it("starts again with activity, but not once the warning is there", () => {
    const { timer, onChange, onTimeout } = setup();
    vi.advanceTimersByTime(30_000);
    timer.activity();
    vi.advanceTimersByTime(30_000);
    expect(onChange).not.toHaveBeenCalled();
    vi.advanceTimersByTime(15_000);
    expect(onChange).toHaveBeenCalled();
    timer.activity();
    vi.advanceTimersByTime(20_000);
    expect(onTimeout).toHaveBeenCalled();
  });
  it("stays when they say so", () => {
    const { timer, onTimeout, onChange } = setup();
    vi.advanceTimersByTime(45_000);
    timer.start();
    expect(onChange).toHaveBeenLastCalledWith(null);
    vi.advanceTimersByTime(30_000);
    expect(onTimeout).not.toHaveBeenCalled();
    timer.stop();
    vi.advanceTimersByTime(90_000);
    expect(onTimeout).not.toHaveBeenCalled();
  });
  it("ends at once after a long sleep", () => {
    const { timer, onTimeout } = setup();
    vi.setSystemTime(Date.now() + 3_600_000);
    timer.activity();
    timer.check();
    expect(onTimeout).toHaveBeenCalledTimes(1);
  });
});
