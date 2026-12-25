import { Component, type Type, signal } from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import {
  APPROVAL_LABELS,
  EMPTY_CARD,
  type CardValue,
  type ExchangeValue,
  type IdentityResult,
  type Loan,
  type LoanValue,
  type Transfer,
} from "@nexa-ui/core";
import { NexaAccountCard } from "./account-card";
import { NexaAccountNumberInput } from "./account-number-input";
import { NexaAccountPicker } from "./account-picker";
import { NexaAmount } from "./amount";
import { NexaAmountInput } from "./amount-input";
import { NexaApprovalTrail } from "./approval-trail";
import { NexaBankCard } from "./bank-card";
import { NexaBudgetBar } from "./budget-bar";
import { NexaCardFields } from "./card-fields";
import { NexaCurrencyPicker } from "./currency-picker";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { NexaExchangeConverter } from "./exchange-converter";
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
import { NexaFlag } from "./flag";
import { NexaIdentityCheck } from "./identity-check";
import { NexaLoanCalculator } from "./loan-calculator";
import { NexaMaskedNumber } from "./masked-number";
import { NexaPayeePicker } from "./payee-picker";
import { NexaPinPad } from "./pin-pad";
import { NexaRateTicker } from "./rate-ticker";
import { NexaSessionTimeout } from "./session-timeout";
import { NexaSparkline } from "./sparkline";
import { NexaSpendingBreakdown } from "./spending-breakdown";
import { NexaStatementTable } from "./statement-table";
import { NexaTermsAcceptance } from "./terms-acceptance";
import { NexaTransactionApproval } from "./transaction-approval";
import { NexaTransactionDetails } from "./transaction-details";
import { NEXA_TRANSACTION_LIST } from "./transaction-list";
import { NexaTransferForm } from "./transfer-form";

/** Not one literal, so nobody takes it for a real code. */
const digits = (length: number, start = 1) => Array.from({ length }, (_, i) => (start + i) % 10).join("");

let fixture: ComponentFixture<unknown>;
let root: HTMLElement;
function show<T>(type: Type<T>, inputs: Record<string, unknown> = {}): T {
  const made = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) made.componentRef.setInput(name, value);
  made.detectChanges();
  fixture = made;
  root = made.nativeElement as HTMLElement;
  return made.componentInstance;
}
const update = () => fixture.detectChanges();
const settle = async () => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    update();
  }
};
/** Finds by its accessible name, or by its text. */
function button(name: string, inside: ParentNode = root): HTMLButtonElement {
  const all = Array.from(inside.querySelectorAll("button"));
  const found = all.find(
    (one) => one.getAttribute("aria-label") === name || one.textContent?.trim().includes(name),
  );
  if (!found) throw new Error(`No button "${name}" in: ${all.map((one) => one.textContent?.trim())}`);
  return found;
}
function click(name: string, inside?: ParentNode): void {
  button(name, inside).click();
  update();
}
function field(label: string): HTMLInputElement {
  const found = Array.from(root.querySelectorAll("label")).find((one) =>
    one.textContent?.trim().startsWith(label),
  );
  return root.querySelector<HTMLInputElement>(`#${found?.htmlFor}`)!;
}
function type(input: HTMLInputElement, value: string, leave = true): void {
  input.focus();
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  update();
  if (leave) {
    input.blur();
    update();
  }
}
function choose(combobox: Element, name: string): void {
  (combobox as HTMLElement).click();
  update();
  const options = Array.from(document.querySelectorAll<HTMLElement>("[role=option]"));
  options.find((one) => one.textContent?.includes(name))!.click();
  update();
}

afterEach(() => vi.useRealTimers());

describe("money", () => {
  it("shows an amount, and hides it", () => {
    show(NexaAmount, { value: "-12.5", currency: "EUR", locale: "en" });
    expect(root.querySelector(".nexa-visually-hidden")?.textContent).toMatch(/12\.50/);
    fixture.componentRef.setInput("hideAmount", true);
    update();
    expect(root.textContent).not.toContain("12");
  });

  @Component({
    imports: [NexaAmountInput, ReactiveFormsModule],
    template: `<nexa-amount-input
      label="Amount"
      locale="en"
      available="100"
      errorText="Fill it in."
      [currencies]="['EUR', 'USD']"
      [(currency)]="currency"
      [formControl]="control"
    />`,
  })
  class AmountHost {
    readonly control = new FormControl<number | null>(null, Validators.required);
    readonly currency = signal("EUR");
  }
  it("is a form field for an amount, with a currency", () => {
    const host = show(AmountHost);
    const input = field("Amount");
    expect(root.textContent).toContain("Available: €100.00");
    expect(input.required).toBe(true);
    input.focus();
    input.blur();
    update();
    expect(root.textContent).toContain("Fill it in.");
    type(input, "120.5");
    expect(host.control.value).toBe(120.5);
    expect(root.textContent).toContain("This is more than you have.");
    choose(root.querySelector("[role=combobox]")!, "US Dollar");
    expect(host.currency()).toBe("USD");
    expect(root.querySelector(".nexa-input__prefix")?.textContent).toContain("$");
    host.control.disable();
    update();
    expect(input.disabled).toBe(true);
  });
  it("finds a currency by its name", () => {
    const picker = show(NexaCurrencyPicker, { label: "Currency", locale: "en" });
    type(field("Currency"), "kenya", false);
    document.querySelector<HTMLElement>("[role=option]")!.click();
    update();
    expect(picker.value()).toBe("KES");
    expect(root.querySelector("nexa-flag path")).not.toBeNull();
  });
  it("exchanges in both directions, and swaps", () => {
    const converter = show(NexaExchangeConverter, { rates: { EUR: 1, USD: 2 }, locale: "en" });
    const to = field("They get");
    expect(to.value).toBe("200.00");
    type(to, "50");
    expect(converter.value()).toEqual({ amount: 25, from: "EUR", to: "USD" } satisfies ExchangeValue);
    click("Swap the currencies");
    expect(converter.value()).toEqual({ amount: 25, from: "USD", to: "EUR" });
    expect(to.value).toBe("12.50");
  });
  it("draws a flag, or the letters", () => {
    show(NexaFlag, { country: "NL", label: "Netherlands" });
    expect(root.getAttribute("role")).toBe("img");
    expect(root.querySelector("path")).not.toBeNull();
    show(NexaFlag, { country: "xk" });
    expect(root.textContent?.trim()).toBe("XK");
  });
});

describe("accounts and cards", () => {
  it("makes the whole account card a button", () => {
    const card = show(NexaAccountCard, {
      account: ACCOUNTS[0],
      pressable: true,
      selected: true,
      hideBalance: true,
    });
    const pressed = vi.fn();
    card.pressed.subscribe(pressed);
    click("Daily account");
    expect(pressed).toHaveBeenCalledOnce();
    expect(button("Daily account").getAttribute("aria-pressed")).toBe("true");
    expect(root.textContent).not.toContain("2,480");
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
    show(NexaBudgetBar, { ...budget, uppercase: true });
    expect(root.textContent).toContain("€1.8K");
    show(NexaBudgetBar, { ...budget, uppercase: false });
    expect(root.textContent).toContain("€1.8k");
  });
  it("shows the whole number of a card with the eye", () => {
    show(NexaBankCard, { number: TEST_CARD, revealable: true, secondaryColor: "#f59e0b" });
    click("Show the number");
    expect(root.textContent).toContain("4242 4242 4242 4242");
    click("Hide the number");
    expect(root.textContent).not.toContain("4242 4242 4242 4242");
    expect(root.className).toContain("nexa-bank-card--two-colors");
    show(NexaBankCard, { number: "4242", revealable: true });
    expect(root.querySelector("button")).toBeNull();
  });
  it("puts the slash in the date right after the month", async () => {
    show(NexaCardFields);
    const field = root.querySelector<HTMLInputElement>('input[autocomplete="cc-exp"]')!;
    const type = async (value: string, inputType: string) => {
      field.value = value;
      field.dispatchEvent(new InputEvent("input", { inputType, bubbles: true }));
      await settle();
    };
    await type("12", "insertText");
    expect(field.value).toBe("12/");
    await type("12", "deleteContentBackward");
    expect(field.value).toBe("1");
  });
  it("filters a statement on a period, and adds up what is left", () => {
    show(NexaStatementTable, {
      transactions: TRANSACTIONS,
      openingBalance: 1535,
      currency: "EUR",
      locale: "en",
      showTotals: true,
      state: { filters: { date: { min: "2026-12-24", max: "2026-12-24" } } },
    });
    expect(root.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(root.querySelector("tfoot")?.textContent).toContain("€");
  });
  it("turns a bank card around", () => {
    const card = show(NexaBankCard, { number: TEST_CARD, flippable: true });
    expect(root.getAttribute("aria-label")).toBe("Visa ending in 4242");
    click("Show the back");
    expect(card.flipped()).toBe(true);
    expect(root.querySelector(".nexa-bank-card__front")?.getAttribute("aria-hidden")).toBe("true");
  });
  it("shows a number, and hides it again after a while", () => {
    vi.useFakeTimers();
    show(NexaMaskedNumber, { value: IBAN, hideAfter: 1000 });
    const text = () => root.querySelector(".nexa-masked-number__text")?.textContent;
    expect(text()).not.toContain("NL91");
    root.querySelector("button")!.click();
    update();
    expect(text()).toBe("NL91 ABNA 0417 1643 00");
    vi.advanceTimersByTime(1000);
    update();
    expect(text()).not.toContain("NL91");
  });
  it("chooses an account that has enough", () => {
    const picker = show(NexaAccountPicker, { label: "From", accounts: ACCOUNTS, amount: 1000 });
    choose(root.querySelector("[role=combobox]")!, "Dollar");
    expect(picker.value()).toBeNull();
    document.querySelectorAll<HTMLElement>("[role=option]")[1]!.click();
    update();
    expect(picker.value()).toBe("savings");
    expect(root.querySelector(".nexa-select__value")?.textContent).toContain("Holiday savings");
  });
  it("chooses somebody who was paid before", () => {
    const picker = show(NexaPayeePicker, { payees: PAYEES, showRecent: true, addable: true });
    const add = vi.fn();
    picker.add.subscribe(add);
    click("Grace");
    expect(picker.value()).toBe("grace");
    expect(root.querySelector<HTMLInputElement>("[role=combobox]")?.value).toBe("Grace Hopper");
    click("+");
    expect(add).toHaveBeenCalledOnce();
  });

  @Component({
    imports: [...NEXA_DESCRIPTION_LIST],
    template: `<dl nexaDescriptionList divided><div nexaDescriptionItem label="To">Ada</div></dl>`,
  })
  class ListHost {}
  it("is a real description list", () => {
    show(ListHost);
    expect(root.querySelector("dl > div > dt")?.textContent).toBe("To");
    expect(root.querySelector("dl > div > dd")?.textContent?.trim()).toBe("Ada");
  });
});

describe("fields", () => {
  it("puts spaces in a card number and checks it when you leave", () => {
    const fields = show(NexaCardFields);
    const checked = vi.fn();
    fields.checked.subscribe(checked);
    const number = field("Card number");
    type(number, TEST_CARD.slice(0, 15) + "3", false);
    expect(number.value).toBe("4242 4242 4242 4243");
    expect(number.getAttribute("aria-invalid")).toBeNull();
    number.blur();
    update();
    expect(number.getAttribute("aria-invalid")).toBe("true");
    type(number, TEST_CARD);
    expect(fields.value()).toEqual({ ...EMPTY_CARD, number: TEST_CARD } satisfies CardValue);
    expect(checked).toHaveBeenLastCalledWith(expect.objectContaining({ network: "visa", valid: false }));
    expect(root.textContent).toContain("Visa");
  });

  @Component({
    imports: [NexaAccountNumberInput, ReactiveFormsModule],
    template: `<nexa-account-number-input label="IBAN" [formControl]="control" (checked)="error = $event" />`,
  })
  class IbanHost {
    readonly control = new FormControl("");
    error: string | null = null;
  }
  it("finds a typing mistake in an IBAN", () => {
    const host = show(IbanHost);
    const input = field("IBAN");
    type(input, "nl91abna0417164301", false);
    expect(input.value).toBe("NL91 ABNA 0417 1643 01");
    expect(input.getAttribute("aria-invalid")).toBeNull();
    input.blur();
    update();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(host.error).toBeTruthy();
    type(input, IBAN);
    expect(host.control.value).toBe(IBAN);
    expect(host.error).toBeNull();
    expect(root.querySelector(".nexa-account-number__right")).not.toBeNull();
  });
});

describe("transactions", () => {
  it("groups them by day, and opens one", () => {
    @Component({
      imports: [...NEXA_TRANSACTION_LIST],
      template: `<nexa-transaction-list
        pressable
        showTotals
        locale="en"
        [today]="today"
        [transactions]="list()"
        (pressed)="opened = $event"
        ><ng-template nexaCategoryIcon let-one>{{ one.category }}</ng-template>
        <p nexaTransactionsEmpty>Nothing yet</p></nexa-transaction-list
      >`,
    })
    class Host {
      readonly today = TODAY;
      readonly list = signal(TRANSACTIONS);
      opened: unknown;
    }
    const host = show(Host);
    const headings = Array.from(root.querySelectorAll("h3"), (one) => one.textContent);
    expect(headings).toEqual(["Today", "Yesterday", expect.stringContaining("21")]);
    expect(root.querySelector("nexa-transaction-icon")?.textContent).toBe("groceries");
    expect(root.textContent).not.toContain("Nothing yet");
    click("City Trains");
    expect(host.opened).toBe(TRANSACTIONS[1]);
    host.list.set([]);
    update();
    expect(root.textContent).toContain("Nothing yet");
  });
  it("shows the details, and a receipt", () => {
    show(NexaTransactionDetails, { transaction: TRANSACTIONS[1], locale: "en" });
    expect(button("Copy the reference")).toBeTruthy();
    expect(root.querySelector("nexa-transaction-icon path")).not.toBeNull();
    fixture.componentRef.setInput("receipt", true);
    fixture.componentRef.setInput("brand", "Nexa Bank");
    update();
    expect(root.getAttribute("aria-label")).toBe("Receipt, City Trains");
    expect(root.textContent).toContain("Nexa Bank");
    expect(root.querySelector("button")).toBeNull();
  });
  it("adds up a statement, without what failed", () => {
    show(NexaStatementTable, {
      transactions: TRANSACTIONS,
      openingBalance: "1535",
      currency: "EUR",
      locale: "en",
    });
    const table = root.querySelector("table, [role=table], [role=grid]")!;
    expect(table.textContent).not.toContain("Pixel Shop");
    expect(table.textContent).toContain("€555.00");
    expect(root.querySelector(".nexa-statement__summary")?.textContent).toContain("Opening balance");
  });
});

describe("payments and safety", () => {
  it("sends money in three steps", async () => {
    const send = vi.fn<(transfer: Transfer) => Promise<void>>();
    send.mockRejectedValueOnce(new Error("No answer.")).mockResolvedValue(undefined);
    show(NexaTransferForm, { accounts: ACCOUNTS, payees: PAYEES, locale: "en", getFee: () => 1.5, send });
    document.body.append(root);
    click("Review");
    expect(root.textContent).toContain("Choose an account.");
    expect(root.textContent).toContain("Fill in an amount.");
    // The first field with a mistake.
    expect(document.activeElement).toBe(root.querySelector("nexa-account-picker [role=combobox]"));
    choose(root.querySelector("nexa-account-picker [role=combobox]")!, "Daily");
    click("Ada");
    type(field("Amount"), "250");
    click("Review");
    expect(document.activeElement?.textContent).toBe("Is this right?");
    expect(root.textContent).toContain("€251.50");
    click("Confirm and send");
    await settle();
    expect(root.textContent).toContain("No answer.");
    click("Confirm and send");
    await settle();
    expect(root.textContent).toContain("€250.00 is on its way to Ada Lovelace.");
    expect(send).toHaveBeenLastCalledWith(
      expect.objectContaining({ amount: 250, fee: 1.5, currency: "EUR", to: PAYEES[0], date: null }),
    );
    root.remove();
  });
  it("takes a PIN from the keys and the keyboard", () => {
    const pad = show(NexaPinPad, { shuffle: true });
    const completed = vi.fn();
    pad.completed.subscribe(completed);
    for (const key of digits(3)) click(key);
    root.dispatchEvent(new KeyboardEvent("keydown", { key: digits(4).at(-1) }));
    update();
    expect(completed).toHaveBeenCalledWith(digits(4));
    fixture.componentRef.setInput("error", "Wrong");
    update();
    expect(root.querySelector("[role=alert]")?.textContent).toBe("Wrong");
    // The next key begins a new one.
    click("5");
    expect(root.querySelector("[role=status]")?.textContent).toBe("1 of 4 digits");
  });
  it("counts wrong codes, and stops", async () => {
    const approve = vi.fn().mockResolvedValue(false);
    show(NexaTransactionApproval, { approve, resend: () => {}, maxAttempts: 2, codeLength: 4 });
    const enter = async () => {
      type(root.querySelector("input")!, digits(4));
      await settle();
    };
    await enter();
    expect(root.textContent).toContain(`${APPROVAL_LABELS.wrong} One try left.`);
    await enter();
    expect(root.textContent).toContain(APPROVAL_LABELS.blocked);
    expect(approve).toHaveBeenCalledTimes(2);
    click("Send a new code");
    await settle();
    expect(root.textContent).toContain("A new code is on its way.");
    approve.mockResolvedValue(true);
    await enter();
    expect(root.textContent).toContain("Approved");
  });
  it("asks before it signs somebody out", () => {
    vi.useFakeTimers();
    const session = show(NexaSessionTimeout, { timeout: 60, warning: 20 });
    const [timedOut, stayed] = [vi.fn(), vi.fn()];
    session.timedOut.subscribe(timedOut);
    session.stayed.subscribe(stayed);
    const pass = (ms: number) => {
      vi.advanceTimersByTime(ms);
      update();
    };
    const dialog = () => document.querySelector("[role=alertdialog]");
    pass(39_000);
    expect(dialog()).toBeNull();
    pass(2000);
    expect(dialog()?.textContent).toContain("Are you still there?");
    click("Stay signed in", document);
    expect(stayed).toHaveBeenCalledOnce();
    expect(dialog()).toBeNull();
    pass(59_000);
    expect(timedOut).not.toHaveBeenCalled();
    pass(2000);
    expect(timedOut).toHaveBeenCalledOnce();
  });
});

describe("compliance", () => {
  it("asks for both sides of an ID card, and sends them", async () => {
    // The previews need this, and jsdom doesn't have it.
    URL.createObjectURL = () => "blob:test";
    URL.revokeObjectURL = () => {};
    const send = vi.fn<(result: IdentityResult<File>) => void>();
    show(NexaIdentityCheck, { send });
    expect(button("Next").disabled).toBe(true);
    root.querySelectorAll<HTMLInputElement>("input[type=radio]")[1]!.click();
    update();
    click("Next");
    const files = ["front", "back"].map((name) => new File([name], `${name}.png`, { type: "image/png" }));
    const uploads = root.querySelectorAll<HTMLInputElement>("input[type=file]");
    expect(uploads).toHaveLength(2);
    const give = (input: HTMLInputElement, file: File) => {
      Object.defineProperty(input, "files", { value: [file], configurable: true, writable: true });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      update();
    };
    give(uploads[0]!, files[0]!);
    expect(button("Next").disabled).toBe(true);
    give(uploads[1]!, files[1]!);
    click("Next");
    expect(root.textContent).toContain("back.png");
    click("Send the photos");
    await settle();
    expect(root.textContent).toContain("We are checking your photos");
    const sent = send.mock.lastCall![0];
    expect([sent.document, sent.front === files[0], sent.back === files[1]]).toEqual(["id-card", true, true]);
  });
  it("lets you agree only at the end of the text", () => {
    const terms = show(NexaTermsAcceptance);
    const accepted = vi.fn();
    terms.accepted.subscribe(accepted);
    const box = root.querySelector<HTMLElement>("[role=region]")!;
    const agree = root.querySelector<HTMLInputElement>("input[type=checkbox]")!;
    Object.defineProperties(box, { scrollHeight: { value: 900 }, clientHeight: { value: 300 } });
    const scroll = (to: number) => {
      box.scrollTop = to;
      box.dispatchEvent(new Event("scroll"));
      update();
    };
    scroll(200);
    expect(agree.disabled).toBe(true);
    scroll(600);
    expect(agree.disabled).toBe(false);
    expect(button("Accept").disabled).toBe(true);
    agree.click();
    update();
    click("Accept");
    expect(accepted).toHaveBeenCalledOnce();
  });
  it("warns when one person made and approved it", () => {
    const samePersonText = (name: string) => `${name} did both.`;
    show(NexaApprovalTrail, { entries: TRAIL, samePersonText });
    expect(root.querySelectorAll("li")).toHaveLength(4);
    expect(root.textContent).not.toContain("did both");
    const entries = [TRAIL[0]!, { id: "x", action: "approved", person: "Ada Lovelace" }];
    fixture.componentRef.setInput("entries", entries);
    update();
    expect(root.textContent).toContain("Ada Lovelace did both.");
  });
});

describe("insights", () => {
  it("shows the largest category first, and lets you choose one", () => {
    const spending = show(NexaSpendingBreakdown, {
      label: "December",
      items: SPENDING,
      currency: "EUR",
      chart: "bar",
      pressable: true,
    });
    const pressed = vi.fn();
    spending.pressed.subscribe(pressed);
    const rows = root.querySelectorAll("li");
    expect(rows[0]!.textContent).toContain("Home");
    rows[1]!.querySelector("button")!.click();
    expect(pressed).toHaveBeenCalledWith(expect.objectContaining({ category: "groceries", change: 13 }));
  });
  it("is a meter that says how much is left", () => {
    show(NexaBudgetBar, { label: "Groceries", spent: "90", limit: "100", currency: "EUR", locale: "en" });
    const meter = root.querySelector("[role=meter]")!;
    expect(meter.getAttribute("aria-valuenow")).toBe("90");
    expect(meter.getAttribute("aria-valuetext")).toContain("€10 left");
  });
  it("calculates a loan again when you change it", () => {
    const calculator = show(NexaLoanCalculator, { currency: "EUR", locale: "en", hideChart: true });
    const calculated = vi.fn<(loan: Loan) => void>();
    calculator.calculated.subscribe(calculated);
    click("Less every month");
    expect(calculated.mock.lastCall![0].rows).toHaveLength(60);
    expect(calculator.value()).toMatchObject({ type: "linear" } satisfies Partial<LoanValue>);
    const rows = () => root.querySelectorAll("tbody tr").length;
    expect(rows()).toBe(5);
    click("Per month");
    expect(rows()).toBe(10);
  });
  it("reads a sparkline as a sentence, or not at all", () => {
    show(NexaSparkline, { data: [1, 3, 2], label: "Balance" });
    expect(root.textContent?.trim()).toBe("Balance: From 1 to 2, lowest 1, highest 3");
    fixture.componentRef.setInput("label", undefined);
    update();
    expect(root.textContent?.trim()).toBe("");
  });
  it("can stop the moving rates, and reads them once", () => {
    show(NexaRateTicker, { items: TICKER, locale: "en" });
    expect(root.querySelectorAll("ul:not([aria-hidden]) > li")).toHaveLength(TICKER.length);
    click("Pause");
    expect(root.classList.contains("nexa-ticker--paused")).toBe(true);
    expect(button("Play")).toBeTruthy();
  });
});

it("has a thin line only when you ask for it", () => {
  const all: [Type<unknown>, Record<string, unknown>][] = [
    [NexaFlag, { country: "NL" }],
    [NexaMaskedNumber, { value: IBAN }],
    [NexaBankCard, { number: TEST_CARD }],
    [NexaAccountCard, { account: ACCOUNTS[0] }],
    [NexaRateTicker, { items: TICKER }],
  ];
  for (const [component, inputs] of all) {
    show(component, inputs);
    expect(root.className).not.toContain("--bordered");
    fixture.componentRef.setInput("bordered", true);
    update();
    expect(root.className).toContain("--bordered");
  }
});
