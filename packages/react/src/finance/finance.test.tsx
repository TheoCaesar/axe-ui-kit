import { APPROVAL_LABELS, EMPTY_CARD, type Loan, type Transfer } from "@nexa-ui/core";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  ACCOUNTS,
  IBAN,
  PAYEES,
  SPENDING,
  TEST_CARD,
  TICKER,
  TODAY,
  TRAIL,
  TRANSACTIONS,
} from "./finance-samples";
import {
  AccountCard,
  AccountNumberInput,
  AccountPicker,
  Amount,
  AmountInput,
  ApprovalTrail,
  BankCard,
  BudgetBar,
  CardFields,
  CurrencyPicker,
  DescriptionItem,
  DescriptionList,
  ExchangeConverter,
  Flag,
  IdentityCheck,
  LoanCalculator,
  MaskedNumber,
  PayeePicker,
  PinPad,
  RateTicker,
  SessionTimeout,
  Sparkline,
  SpendingBreakdown,
  StatementTable,
  TermsAcceptance,
  TransactionApproval,
  TransactionDetails,
  TransactionList,
  TransferForm,
} from "./index";

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  // jsdom and Vitest don't agree about files.
  URL.createObjectURL = () => "blob:test";
  URL.revokeObjectURL = () => {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
/** Not one literal, so nobody takes it for a real code. */
const digits = (length: number, start = 1) => Array.from({ length }, (_, i) => (start + i) % 10).join("");
const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("money", () => {
  it("shows an amount, and says it once", () => {
    const { container, rerender } = render(<Amount value={-12.5} currency="EUR" locale="en" />);
    expect(container.querySelector(".nexa-visually-hidden")?.textContent).toMatch(/12\.50/);
    rerender(<Amount value={-12.5} currency="EUR" locale="en" hidden hiddenLabel="Hidden" />);
    expect(container.textContent).not.toContain("12");
    expect(container.textContent).toContain("Hidden");
  });
  it("says when an amount is more than there is", () => {
    const onChange = vi.fn();
    render(
      <AmountInput label="Amount" locale="en" currency="EUR" available={100} onValueChange={onChange} />,
    );
    const field = screen.getByLabelText("Amount");
    expect(screen.getByText("Available: €100.00")).toBeTruthy();
    fireEvent.change(field, { target: { value: "120.5" } });
    fireEvent.blur(field);
    expect(onChange).toHaveBeenLastCalledWith(120.5);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("This is more than you have.")).toBeTruthy();
  });
  it("finds a currency by its name", () => {
    const onChange = vi.fn();
    render(<CurrencyPicker label="Currency" locale="en" onValueChange={onChange} />);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "kenya" } });
    fireEvent.click(screen.getByRole("option", { name: /KES/ }));
    expect(onChange).toHaveBeenCalledWith("KES");
  });
  it("exchanges in both directions, and swaps", () => {
    const onChange = vi.fn();
    render(<ExchangeConverter rates={{ EUR: 1, USD: 2 }} locale="en" onValueChange={onChange} />);
    const to = screen.getByLabelText("They get") as HTMLInputElement;
    expect(to.value).toBe("200.00");
    fireEvent.change(to, { target: { value: "50" } });
    fireEvent.blur(to);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ amount: 25, result: 50, rate: 2 }));
    fireEvent.click(button(/swap/i));
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ from: "USD", to: "EUR", amount: 25, result: 12.5 }),
    );
  });
  it("draws a flag, or the letters", () => {
    const { container, rerender } = render(<Flag country="NL" label="Netherlands" />);
    expect(screen.getByRole("img", { name: "Netherlands" }).querySelector("path")).toBeTruthy();
    rerender(<Flag country="xk" />);
    expect(container.textContent).toBe("XK");
  });
});

describe("accounts and cards", () => {
  it("makes the whole account card a button", () => {
    const onSelect = vi.fn();
    render(<AccountCard account={ACCOUNTS[0]!} onSelect={onSelect} selected hideBalance locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Daily account", pressed: true }));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(document.body.textContent).not.toContain("2,480");
  });
  it("writes short amounts with a large or a small letter", () => {
    const budget = {
      label: "Rent",
      spent: 1800,
      limit: 2500,
      currency: "EUR",
      locale: "en",
      shortAmounts: true,
    };
    const { container, rerender } = render(<BudgetBar {...budget} uppercase />);
    expect(container.textContent).toContain("€1.8K");
    rerender(<BudgetBar {...budget} uppercase={false} />);
    expect(container.textContent).toContain("€1.8k");
    const items = [{ category: "travel", amount: 3400 }];
    rerender(
      <SpendingBreakdown
        label="Spent"
        items={items}
        currency="EUR"
        locale="en"
        shortAmounts
        uppercase={false}
      />,
    );
    expect(container.textContent).toContain("€3.4k");
  });
  it("shows the whole number of a card with the eye", () => {
    const onRevealedChange = vi.fn();
    const { rerender } = render(
      <BankCard number={TEST_CARD} revealable onRevealedChange={onRevealedChange} />,
    );
    fireEvent.click(button("Show the number"));
    expect(onRevealedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("4242 4242 4242 4242")).toBeTruthy();
    fireEvent.click(button("Hide the number"));
    expect(screen.queryByText("4242 4242 4242 4242")).toBeNull();
    rerender(<BankCard number="4242" revealable />);
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("turns a bank card around", () => {
    const { container } = render(<BankCard number={TEST_CARD} flippable />);
    expect(screen.getByRole("group", { name: "Visa ending in 4242" })).toBeTruthy();
    expect(container.textContent).not.toContain(TEST_CARD.slice(0, 4) + " 4242");
    fireEvent.click(button("Show the back"));
    expect(container.querySelector(".nexa-bank-card__front")?.getAttribute("aria-hidden")).toBe("true");
    expect(button("Show the front")).toBeTruthy();
  });
  it("shows a number, and hides it again after a while", () => {
    vi.useFakeTimers();
    const { container } = render(<MaskedNumber value={IBAN} hideAfter={1000} />);
    const text = () => container.querySelector(".nexa-masked-number__text")!.textContent;
    expect(text()).not.toContain("NL91");
    fireEvent.click(button(/show/i));
    expect(text()).toBe("NL91 ABNA 0417 1643 00");
    act(() => vi.advanceTimersByTime(1000));
    expect(text()).not.toContain("NL91");
  });
  it("doesn't let you choose an account with too little", () => {
    render(<AccountPicker label="From" accounts={ACCOUNTS} amount={1000} />);
    fireEvent.click(screen.getByRole("combobox"));
    expect(screen.getByRole("option", { name: /Dollar/ }).getAttribute("aria-disabled")).toBe("true");
  });
  it("chooses somebody who was paid before", () => {
    const onChange = vi.fn();
    render(<PayeePicker payees={PAYEES} showRecent onValueChange={onChange} />);
    fireEvent.click(button("Grace"));
    expect(onChange).toHaveBeenCalledWith("grace");
    expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("Grace Hopper");
  });
  it("is a real description list", () => {
    const { container } = render(
      <DescriptionList>
        <DescriptionItem label="To">Ada</DescriptionItem>
      </DescriptionList>,
    );
    expect(container.querySelector("dl > div > dt")?.textContent).toBe("To");
    expect(container.querySelector("dl > div > dd")?.textContent).toBe("Ada");
  });
});

describe("fields", () => {
  it("puts spaces in a card number and checks it when you leave", () => {
    const onChange = vi.fn();
    render(<CardFields onValueChange={onChange} />);
    const number = screen.getByLabelText("Card number") as HTMLInputElement;
    expect(number.autocomplete).toBe("cc-number");
    fireEvent.change(number, { target: { value: TEST_CARD.slice(0, 15) + "3" } });
    expect(number.value).toBe("4242 4242 4242 4243");
    expect(number.getAttribute("aria-invalid")).not.toBe("true");
    fireEvent.blur(number);
    expect(number.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(number, { target: { value: TEST_CARD } });
    expect(onChange).toHaveBeenLastCalledWith(
      { ...EMPTY_CARD, number: TEST_CARD },
      expect.objectContaining({ network: "visa", valid: false }),
    );
  });
  it("finds a typing mistake in an IBAN", () => {
    const onChange = vi.fn();
    render(<AccountNumberInput label="IBAN" onValueChange={onChange} />);
    const field = screen.getByLabelText("IBAN") as HTMLInputElement;
    fireEvent.focus(field);
    fireEvent.change(field, { target: { value: "nl91abna0417164301" } });
    expect(field.value).toBe("NL91 ABNA 0417 1643 01");
    expect(field.getAttribute("aria-invalid")).not.toBe("true");
    fireEvent.blur(field);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(field, { target: { value: IBAN } });
    expect(onChange).toHaveBeenLastCalledWith(IBAN, null);
  });
  it("keeps the cursor in its place while you type in the middle", () => {
    render(<AccountNumberInput label="IBAN" defaultValue="NL91ABNA0417" />);
    const field = screen.getByLabelText("IBAN") as HTMLInputElement;
    field.focus();
    // "NL91 ABNA 0417" with an X after "NL91 A"
    fireEvent.change(field, { target: { value: "NL91 AXBNA 0417", selectionStart: 7, selectionEnd: 7 } });
    expect(field.value).toBe("NL91 AXBN A041 7");
    expect(field.selectionStart).toBe(7);
  });
});

describe("transactions", () => {
  it("groups them by day, and opens one", () => {
    const onSelect = vi.fn();
    render(<TransactionList transactions={TRANSACTIONS} today={TODAY} locale="en" onSelect={onSelect} />);
    expect(screen.getAllByRole("heading").map((one) => one.textContent)).toEqual([
      "Today",
      "Yesterday",
      expect.stringContaining("21"),
    ]);
    const today = screen.getByRole("region", { name: "Today" });
    expect(within(today).getAllByRole("listitem")).toHaveLength(2);
    fireEvent.click(button(/City Trains/));
    expect(onSelect).toHaveBeenCalledWith(TRANSACTIONS[1]);
  });
  it("shows the details, and a receipt", () => {
    const { rerender } = render(<TransactionDetails transaction={TRANSACTIONS[1]!} locale="en" />);
    expect(button("Copy the reference")).toBeTruthy();
    rerender(<TransactionDetails transaction={TRANSACTIONS[1]!} receipt brand="Nexa Bank" />);
    expect(screen.getByRole("group", { name: "Receipt, City Trains" })).toBeTruthy();
  });
  it("adds up a statement, without what failed", () => {
    render(<StatementTable transactions={TRANSACTIONS} openingBalance={1535} currency="EUR" locale="en" />);
    const table = screen.getByRole("table", { name: "Statement" });
    expect(within(table).queryByText(/Pixel Shop/)).toBeNull();
    expect(within(table).getByText("€555.00")).toBeTruthy();
  });
  it("filters a statement on a period, and adds up what is left", () => {
    const filters = { date: { min: "2026-12-24", max: "2026-12-24" } };
    const statement = { transactions: TRANSACTIONS, openingBalance: 1535, currency: "EUR", locale: "en" };
    const { container, rerender } = render(<StatementTable {...statement} showTotals state={{ filters }} />);
    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(container.querySelector("tfoot")?.textContent).toContain("€");
    expect(button(/Filter.*Date/)).toBeTruthy();
    rerender(<StatementTable {...statement} hideFilters />);
    expect(screen.queryByRole("button", { name: /Filter/ })).toBeNull();
  });
  it("puts the slash in the date right after the month", () => {
    render(<CardFields />);
    const field = screen.getByLabelText("Expiry date") as HTMLInputElement;
    fireEvent.change(field, { target: { value: "12" } });
    expect(field.value).toBe("12/");
    fireEvent.input(field, { target: { value: "12" }, inputType: "deleteContentBackward" });
    expect(field.value).toBe("1");
  });
});

describe("payments and safety", () => {
  it("sends money in three steps", async () => {
    const onSubmit = vi.fn<(transfer: Transfer) => Promise<void>>();
    onSubmit.mockRejectedValueOnce(new Error("No answer.")).mockResolvedValue(undefined);
    render(
      <TransferForm accounts={ACCOUNTS} payees={PAYEES} locale="en" getFee={() => 1.5} onSubmit={onSubmit} />,
    );
    fireEvent.click(button("Review"));
    expect(screen.getByText("Choose an account.")).toBeTruthy();
    expect(screen.getByText("Fill in an amount.")).toBeTruthy();
    // The first field with a mistake.
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: /From/ }));
    fireEvent.click(screen.getByRole("combobox", { name: /From/ }));
    fireEvent.click(screen.getByRole("option", { name: /Daily/ }));
    fireEvent.click(button("Ada"));
    const amount = screen.getByLabelText("Amount");
    fireEvent.change(amount, { target: { value: "250" } });
    fireEvent.blur(amount);
    fireEvent.click(button("Review"));
    expect(document.activeElement?.textContent).toBe("Is this right?");
    expect(screen.getByText("€251.50")).toBeTruthy();
    fireEvent.click(button("Confirm and send"));
    await screen.findByText("No answer.");
    fireEvent.click(button("Confirm and send"));
    await screen.findByText("€250.00 is on its way to Ada Lovelace.");
    expect(onSubmit).toHaveBeenLastCalledWith(
      expect.objectContaining({ amount: 250, fee: 1.5, currency: "EUR", to: PAYEES[0], date: null }),
    );
  });
  it("takes a PIN from the keys and the keyboard", () => {
    const onComplete = vi.fn();
    const { rerender } = render(<PinPad onComplete={onComplete} />);
    for (const key of digits(3)) fireEvent.click(button(key));
    fireEvent.keyDown(screen.getByRole("group"), { key: digits(4).at(-1) });
    expect(onComplete).toHaveBeenCalledWith(digits(4));
    rerender(<PinPad onComplete={onComplete} error="Wrong" />);
    expect(screen.getByRole("alert").textContent).toBe("Wrong");
    // The next key begins a new one.
    fireEvent.click(button("5"));
    expect(screen.getByRole("status").textContent).toBe("1 of 4 digits");
  });
  it("counts wrong codes, and stops", async () => {
    const onApprove = vi.fn().mockResolvedValue(false);
    render(<TransactionApproval onApprove={onApprove} onResend={() => {}} maxAttempts={2} codeLength={4} />);
    const type = () => fireEvent.change(screen.getAllByRole("textbox")[0]!, { target: { value: digits(4) } });
    type();
    await screen.findByText(`${APPROVAL_LABELS.wrong} One try left.`);
    type();
    await screen.findByText(APPROVAL_LABELS.blocked);
    expect(onApprove).toHaveBeenCalledTimes(2);
    fireEvent.click(button("Send a new code"));
    onApprove.mockResolvedValue(true);
    await screen.findByText("A new code is on its way.");
    type();
    await screen.findByText("Approved");
  });
  it("asks before it signs somebody out", () => {
    vi.useFakeTimers();
    const [onTimeout, onStay] = [vi.fn(), vi.fn()];
    render(<SessionTimeout timeout={60} warning={20} onTimeout={onTimeout} onStay={onStay} />);
    act(() => vi.advanceTimersByTime(39_000));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("alertdialog", { name: "Are you still there?" })).toBeTruthy();
    fireEvent.click(button("Stay signed in"));
    expect(onStay).toHaveBeenCalledOnce();
    act(() => vi.advanceTimersByTime(59_000));
    expect(onTimeout).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(2000));
    expect(onTimeout).toHaveBeenCalledOnce();
  });
});

describe("compliance", () => {
  it("asks for both sides of an ID card, and sends them", async () => {
    const onSubmit = vi.fn();
    const { container } = render(<IdentityCheck onSubmit={onSubmit} />);
    expect((button("Next") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Identity card" }));
    fireEvent.click(button("Next"));
    const files = ["front", "back"].map((name) => new File([name], `${name}.png`, { type: "image/png" }));
    const inputs = () => container.querySelectorAll<HTMLInputElement>("input[type=file]");
    expect(inputs()).toHaveLength(2);
    fireEvent.change(inputs()[0]!, { target: { files: [files[0]] } });
    expect((button("Next") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(inputs()[1]!, { target: { files: [files[1]] } });
    fireEvent.click(button("Next"));
    fireEvent.click(button("Send the photos"));
    await screen.findByText("We are checking your photos");
    const sent = onSubmit.mock.lastCall![0];
    expect(sent.document).toBe("id-card");
    // Vitest can't compare the content of files.
    expect([sent.front === files[0], sent.back === files[1], sent.selfie]).toEqual([true, true, null]);
  });
  it("lets you agree only at the end of the text", () => {
    const onAccept = vi.fn();
    render(<TermsAcceptance onAccept={onAccept}>Long text</TermsAcceptance>);
    const box = screen.getByRole("region");
    const agree = screen.getByRole("checkbox") as HTMLInputElement;
    Object.defineProperties(box, { scrollHeight: { value: 900 }, clientHeight: { value: 300 } });
    box.scrollTop = 200;
    fireEvent.scroll(box);
    expect(agree.disabled).toBe(true);
    box.scrollTop = 600;
    fireEvent.scroll(box);
    expect(agree.disabled).toBe(false);
    expect((button("Accept") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(agree);
    fireEvent.click(button("Accept"));
    expect(onAccept).toHaveBeenCalledOnce();
  });
  it("warns when one person made and approved it", () => {
    const text = (name: string) => `${name} did both.`;
    const { rerender } = render(<ApprovalTrail entries={TRAIL} samePersonText={text} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.queryByText(/did both/)).toBeNull();
    rerender(
      <ApprovalTrail
        entries={[TRAIL[0]!, { id: "x", action: "approved", person: "Ada Lovelace" }]}
        samePersonText={text}
      />,
    );
    expect(screen.getByText("Ada Lovelace did both.")).toBeTruthy();
  });
});

describe("insights", () => {
  it("shows the largest category first, and lets you choose one", () => {
    const onSelect = vi.fn();
    render(
      <SpendingBreakdown label="December" items={SPENDING} currency="EUR" chart="bar" onSelect={onSelect} />,
    );
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]!.textContent).toContain("Home");
    fireEvent.click(within(rows[1]!).getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ category: "groceries", change: 13 }));
  });
  it("is a meter that says how much is left", () => {
    render(<BudgetBar label="Groceries" spent={90} limit={100} currency="EUR" locale="en" />);
    const meter = screen.getByRole("meter", { name: "Groceries" });
    expect(meter.getAttribute("aria-valuenow")).toBe("90");
    expect(meter.getAttribute("aria-valuetext")).toContain("€10 left");
  });
  it("calculates a loan again when you change it", async () => {
    const onChange = vi.fn<(value: unknown, loan: Loan) => void>();
    render(<LoanCalculator currency="EUR" locale="en" hideChart onValueChange={onChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "Less every month" }));
    expect(onChange.mock.lastCall![1].rows).toHaveLength(60);
    fireEvent.click(button("Show the repayment table"));
    await waitFor(() => expect(screen.getByRole("table", { name: "Repayment table" })).toBeTruthy());
  });
  it("reads a sparkline as a sentence, or not at all", () => {
    const { container, rerender } = render(<Sparkline data={[1, 3, 2]} label="Balance" />);
    expect(container.textContent).toBe("Balance: From 1 to 2, lowest 1, highest 3");
    rerender(<Sparkline data={[1, 3, 2]} />);
    expect(container.textContent).toBe("");
  });
  it("can stop the moving rates, and reads them once", () => {
    const { container } = render(<RateTicker items={TICKER} locale="en" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(TICKER.length);
    fireEvent.click(button("Pause"));
    expect(container.querySelector(".nexa-ticker--paused")).toBeTruthy();
    expect(button("Play")).toBeTruthy();
  });
});

it("has a thin line only when you ask for it", () => {
  const all = (bordered: boolean) => (
    <>
      <Flag country="NL" bordered={bordered} />
      <MaskedNumber value={IBAN} bordered={bordered} />
      <DescriptionList variant="filled" bordered={bordered} />
      <BankCard number={TEST_CARD} bordered={bordered} />
      <AccountCard account={ACCOUNTS[0]!} bordered={bordered} />
      <TransactionList transactions={[]} bordered={bordered} />
      <RateTicker items={TICKER} bordered={bordered} />
    </>
  );
  const { container, rerender } = render(all(false));
  expect(container.querySelectorAll('[class*="--bordered"]')).toHaveLength(0);
  rerender(all(true));
  expect(container.querySelectorAll('[class*="--bordered"]')).toHaveLength(7);
});
it("draws on the server too", () => {
  const html = renderToString(
    <>
      <PinPad shuffle />
      <TermsAcceptance onAccept={() => {}}>Text</TermsAcceptance>
      <SessionTimeout onTimeout={() => {}} />
      <TransferForm accounts={ACCOUNTS} payees={PAYEES} onSubmit={() => {}} />
      <LoanCalculator currency="EUR" />
    </>,
  );
  expect(html).toContain("Enter your PIN");
});
it("can be controlled", () => {
  function App() {
    const [value, setValue] = useState<string | null>("EUR");
    return (
      <CurrencyPicker
        label={`Now ${value}`}
        value={value}
        onValueChange={setValue}
        currencies={["EUR", "USD"]}
      />
    );
  }
  render(<App />);
  fireEvent.click(screen.getByRole("combobox"));
  fireEvent.click(screen.getByRole("option", { name: /USD/ }));
  expect(screen.getByLabelText("Now USD")).toBeTruthy();
});
