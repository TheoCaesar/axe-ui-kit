import type { ListboxOption } from "../listbox/listbox";
import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";
import { formatMoney } from "./money";
import {
  HIDE_ICON_PATH,
  SHOW_ICON_PATH,
  formatCardNumber,
  formatExpiry,
  getCardNetwork,
  getCardNetworkName,
  maskNumber,
} from "./numbers";
import type { CardNetwork } from "./numbers";

/** The look that the boxes of this family share. */
export const FINANCE_VARIANTS = ["filled", "elevated", "plain"] as const;
/**
 * "filled" has a soft colour, "elevated" a shadow. "plain" has only its
 * content, and gets a panel on the coloured page of a theme.
 */
export type FinanceVariant = (typeof FINANCE_VARIANTS)[number];
export interface FinanceBoxOptions {
  variant?: FinanceVariant;
  /** A thin line around it, for a place where the colour alone is not enough. */
  bordered?: boolean;
}
export const FINANCE_BOX_CLASS = "nexa-finance-box";
export function getFinanceBoxClassName(
  name: string,
  options: FinanceBoxOptions = {},
  ...extra: Parameters<typeof cx>
): string {
  return cx(
    `nexa-${name}`,
    FINANCE_BOX_CLASS,
    `${FINANCE_BOX_CLASS}--${options.variant ?? "filled"}`,
    options.bordered && `nexa-${name}--bordered ${FINANCE_BOX_CLASS}--bordered`,
    ...extra,
  );
}

// ---------- Accounts ----------

export const ACCOUNT_KINDS = [
  "current",
  "savings",
  "credit",
  "loan",
  "investment",
  "business",
  "wallet",
] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

export interface BankAccount {
  id: string;
  /** Such as "Daily account". */
  name: string;
  /** IBAN or account number. It is shown with dots, except for the end. */
  number?: string;
  /** Such as 1250.5. */
  balance: number;
  /** ISO code, such as "EUR". */
  currency: string;
  /** What can be spent, when that isn't the balance. */
  available?: number;
  /** Decides the icon. */
  kind?: AccountKind;
  disabled?: boolean;
}

/** SVG path data (24×24, 2px stroke). */
export const ACCOUNT_ICON_PATHS: Record<AccountKind, string> = {
  current: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18",
  savings:
    "M5 11a6 6 0 0 1 6-5h3a6 6 0 0 1 2 .3L19 5v3.5a6 6 0 0 1 1.5 2.5H22v4h-2a6 6 0 0 1-2 2.5V20h-3v-1.5h-4V20H8v-2.5A6 6 0 0 1 5 12zM5 12a2 2 0 0 1-2-2M15.5 11.5v.01M10 9h3",
  credit: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20M6 15h4",
  loan: "M4 20V9l8-6 8 6v11zM9.5 20v-6h5v6",
  investment: "M3 17l6-6 4 4 8-8M15 7h6v6",
  business:
    "M4 8h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18",
  wallet: "M19 7H5a2 2 0 0 1 0-4h12v4M3 5v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2M17 13.5v.01",
};

export interface AccountLabels {
  available: string;
  /** In the picker, for an account that has too little on it. */
  tooLittle: string;
  /** Spoken name of the number. */
  ending: (end: string) => string;
}
export const ACCOUNT_LABELS: AccountLabels = {
  available: "Available",
  tooLittle: "Not enough money",
  ending: (end) => `ending in ${end}`,
};

export const getSpendable = (account: BankAccount): number => account.available ?? account.balance;

export interface AccountOption extends ListboxOption {
  account: BankAccount;
  balance: string;
  number: string;
}
/** Options for a Select. With `amount`, accounts that have less can't be chosen. */
export function getAccountOptions(
  accounts: readonly BankAccount[],
  {
    amount,
    locale,
    labels,
  }: { amount?: number | null; locale?: string; labels?: Partial<AccountLabels> } = {},
): AccountOption[] {
  const texts = { ...ACCOUNT_LABELS, ...labels };
  return accounts.map((account) => {
    const short = !!amount && getSpendable(account) < amount;
    const number = account.number ? maskNumber(account.number, { short: true }) : "";
    return {
      value: account.id,
      label: account.name,
      description: short ? texts.tooLittle : number,
      disabled: account.disabled || short,
      keywords: [account.number ?? "", account.currency],
      account,
      number,
      balance: formatMoney(getSpendable(account), { currency: account.currency, locale }),
    };
  });
}

// ---------- Payees ----------

export interface Payee {
  id: string;
  name: string;
  /** IBAN or account number. */
  number: string;
  /** Such as the name of the bank. */
  bank?: string;
  /** Picture; without one you see the initials. */
  image?: string;
  /** Paid not long ago: shown as a quick choice, and first in the list. */
  recent?: boolean;
  disabled?: boolean;
}
export interface PayeeLabels {
  label: string;
  placeholder: string;
  recent: string;
  all: string;
  add: string;
  empty: string;
}
export const PAYEE_LABELS: PayeeLabels = {
  label: "To",
  placeholder: "Search a name or number",
  recent: "Recent",
  all: "Everyone",
  add: "New payee",
  empty: "Nobody found",
};
export interface PayeeOption extends ListboxOption {
  payee: Payee;
}
export function getPayeeOptions(payees: readonly Payee[], labels: Partial<PayeeLabels> = {}): PayeeOption[] {
  const texts = { ...PAYEE_LABELS, ...labels };
  const grouped = payees.some((one) => one.recent) && payees.some((one) => !one.recent);
  return [...payees]
    .sort((a, b) => Number(!!b.recent) - Number(!!a.recent))
    .map((payee) => ({
      value: payee.id,
      label: payee.name,
      description: [maskNumber(payee.number, { short: true }), payee.bank].filter(Boolean).join(" · "),
      group: grouped ? (payee.recent ? texts.recent : texts.all) : undefined,
      disabled: payee.disabled,
      keywords: [payee.number, payee.bank ?? ""],
      payee,
    }));
}

// ---------- Bank card ----------

export const BANK_CARD_STYLES = [
  "brand",
  "accent",
  "gradient",
  "aurora",
  "waves",
  "stripe",
  "band",
  "dark",
  "light",
  "metal",
  "glass",
] as const;
export type BankCardStyle = (typeof BANK_CARD_STYLES)[number];
export const BANK_CARD_SIZES = ["sm", "md", "lg", "full"] as const;
/** 15, 20 or 25rem wide. "full" takes the width there is. Everything on the card grows along. */
export type BankCardSize = (typeof BANK_CARD_SIZES)[number];

export interface BankCardOptions {
  /** How the card looks. */
  design?: BankCardStyle;
  size?: BankCardSize;
  /** Another colour for the card, in place of the one of the theme. The text becomes black or white by itself. */
  color?: string;
  /** For the other parts: the end of the gradient, the glow, the waves, the stripe, the band, or a line below. */
  secondaryColor?: string;
  /** Blocked for now: grey, with a label. */
  frozen?: boolean;
  /** Shows the back, with the security code. */
  flipped?: boolean;
  bordered?: boolean;
}
export const BANK_CARD_DEFAULTS = { design: "brand", size: "md" } as const;
export const BANK_CARD_CLASS = "nexa-bank-card";

export interface BankCardLabels {
  card: string;
  holder: string;
  expiry: string;
  cvc: string;
  frozen: string;
  showBack: string;
  showFront: string;
  showNumber: string;
  hideNumber: string;
  ending: (end: string) => string;
}
export const BANK_CARD_LABELS: BankCardLabels = {
  card: "Card",
  holder: "Card holder",
  expiry: "Valid thru",
  cvc: "Security code",
  frozen: "Frozen",
  showBack: "Show the back",
  showFront: "Show the front",
  showNumber: "Show the number",
  hideNumber: "Hide the number",
  ending: (end) => `ending in ${end}`,
};

/** Snowflake, contactless waves, and turning around (24×24, 2px stroke). */
export const FROZEN_ICON_PATH =
  "M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3 10.5l3.4-1L5.5 6M21 13.5l-3.4 1 .9 3.5M21 10.5l-3.4-1 .9-3.5M3 13.5l3.4 1-.9 3.5";
export const CONTACTLESS_ICON_PATH = "M6 9a6 6 0 0 1 0 6M10 6.5a11 11 0 0 1 0 11M14 4a16 16 0 0 1 0 16";
export const FLIP_ICON_PATH = "M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5";

export interface BankCardContent {
  /** The whole number, or only the last four digits. */
  number: string;
  /** "0528" or "05/28". */
  expiry?: string;
  network?: CardNetwork;
  /** Shows the whole number and the security code. */
  revealed?: boolean;
  cvc?: string;
}

export function getBankCard(
  content: BankCardContent,
  options: BankCardOptions = {},
  labels: Partial<BankCardLabels> = {},
) {
  const o = resolveOptions<Pick<BankCardOptions, "design" | "size">>(BANK_CARD_DEFAULTS, options);
  const texts = { ...BANK_CARD_LABELS, ...labels };
  const digits = content.number.replace(/\D/g, "");
  const end = digits.slice(-4);
  const whole = digits.length > 4;
  const network = content.network ?? (whole ? getCardNetwork(digits) : null);
  const name = network ? getCardNetworkName(network) : "";
  const hidden = whole ? "•".repeat(digits.length - 4) + end : `••••••••••••${end}`;
  const spoken = [
    name || texts.card,
    content.revealed && whole ? formatCardNumber(digits) : texts.ending(end),
  ];
  if (options.frozen) spoken.push(`(${texts.frozen})`);
  return {
    className: cx(
      BANK_CARD_CLASS,
      `${BANK_CARD_CLASS}--${o.design}`,
      `${BANK_CARD_CLASS}--${o.size}`,
      options.color && `${BANK_CARD_CLASS}--custom`,
      options.secondaryColor && `${BANK_CARD_CLASS}--two-colors`,
      options.frozen && `${BANK_CARD_CLASS}--frozen`,
      options.flipped && `${BANK_CARD_CLASS}--flipped`,
      options.bordered && `${BANK_CARD_CLASS}--bordered`,
    ),
    label: spoken.join(" "),
    number: content.revealed && whole ? formatCardNumber(digits) : groupDots(hidden, network),
    expiry: content.expiry ? formatExpiry(content.expiry.replace(/\D/g, "")) : "",
    cvc: content.revealed && content.cvc ? content.cvc : "•".repeat(content.cvc?.length ?? 3),
    network,
    networkName: name,
    /** With only the last four digits there is nothing more to show. */
    canReveal: whole,
    revealLabel: content.revealed ? texts.hideNumber : texts.showNumber,
    revealIconPath: content.revealed ? HIDE_ICON_PATH : SHOW_ICON_PATH,
    flipLabel: options.flipped ? texts.showFront : texts.showBack,
    labels: texts,
  };
}
const groupDots = (text: string, network: CardNetwork | null) =>
  network === "amex" && text.length === 15
    ? `${text.slice(0, 4)} ${text.slice(4, 10)} ${text.slice(10)}`
    : text.replace(/(.{4})(?=.)/g, "$1 ");
