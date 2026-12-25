import { getToday, type ISODate } from "../calendar/dates";
import type { TimelineColor } from "../timeline/timeline";
import { delay } from "../utils/timer";
import { readStorage, writeStorage } from "../utils/storage";
import { getSpendable, type BankAccount, type Payee } from "./accounts";
import { formatMoney } from "./money";

/*
 * Screens that take more than one step. They only collect and show things: your
 * server moves the money, checks the code and decides who somebody is. Never
 * trust a check that only happened in the browser.
 */

/** "Something went wrong" for what a promise threw, unless it threw an Error with a text for people. */
export const getErrorText = (error: unknown, fallback: string): string =>
  error instanceof Error && error.message
    ? error.message
    : typeof error === "string" && error
      ? error
      : fallback;

// ---------- Transfer ----------

export interface TransferDraft {
  /** Id of the account the money comes from. */
  from: string | null;
  /** Id of the payee. */
  to: string | null;
  amount: number | null;
  reference: string;
  date: ISODate | null;
}
export const EMPTY_TRANSFER: TransferDraft = {
  from: null,
  to: null,
  amount: null,
  reference: "",
  date: null,
};
/** What you get when somebody confirms. */
export interface Transfer {
  from: BankAccount;
  to: Payee;
  amount: number;
  currency: string;
  /** What it costs, in the same currency. */
  fee: number;
  reference: string;
  /** Null is right away. */
  date: ISODate | null;
}
export const TRANSFER_STEPS = ["details", "review", "done"] as const;
export type TransferStep = (typeof TRANSFER_STEPS)[number];
export interface TransferLabels {
  title: string;
  steps: Record<TransferStep, string>;
  from: string;
  to: string;
  amount: string;
  reference: string;
  referenceHelp: string;
  date: string;
  now: string;
  fee: string;
  free: string;
  total: string;
  next: string;
  back: string;
  confirm: string;
  again: string;
  reviewTitle: string;
  doneTitle: string;
  doneText: (amount: string, name: string) => string;
  plannedText: (amount: string, name: string, date: string) => string;
  fromError: string;
  toError: string;
  amountError: string;
  minError: (amount: string) => string;
  maxError: (amount: string) => string;
  balanceError: string;
  failed: string;
}
export const TRANSFER_LABELS: TransferLabels = {
  title: "Transfer money",
  steps: { details: "Details", review: "Review", done: "Done" },
  from: "From",
  to: "To",
  amount: "Amount",
  reference: "Reference",
  referenceHelp: "The other person sees this.",
  date: "Date",
  now: "Right away",
  fee: "Fee",
  free: "Free",
  total: "Total",
  next: "Review",
  back: "Back",
  confirm: "Confirm and send",
  again: "New transfer",
  reviewTitle: "Is this right?",
  doneTitle: "Sent",
  doneText: (amount, name) => `${amount} is on its way to ${name}.`,
  plannedText: (amount, name, date) => `${amount} goes to ${name} on ${date}.`,
  fromError: "Choose an account.",
  toError: "Choose who gets the money.",
  amountError: "Fill in an amount.",
  minError: (amount) => `The least you can send is ${amount}.`,
  maxError: (amount) => `The most you can send is ${amount}.`,
  balanceError: "There is not enough money on this account.",
  failed: "The transfer didn't work. No money was sent. Try again.",
};
export interface TransferRules {
  accounts: readonly BankAccount[];
  payees: readonly Payee[];
  /** The smallest amount. */
  min?: number;
  /** The largest amount, such as a daily limit. */
  max?: number;
  /** What it costs. */
  getFee?: (draft: TransferDraft) => number;
  locale?: string;
}
export type TransferErrors = Partial<Record<"from" | "to" | "amount", string>>;

/** The errors, and the transfer itself when there are none. */
export function checkTransfer(
  draft: TransferDraft,
  rules: TransferRules,
  labels: Partial<TransferLabels> = {},
): { errors: TransferErrors; transfer: Transfer | null; fee: number } {
  const texts = { ...TRANSFER_LABELS, ...labels };
  const { accounts, payees, min, max, getFee, locale } = rules;
  const errors: TransferErrors = {};
  const from = accounts.find((one) => one.id === draft.from);
  const to = payees.find((one) => one.id === draft.to);
  const { amount } = draft;
  const fee = amount ? (getFee?.(draft) ?? 0) : 0;
  const money = (value: number) => formatMoney(value, { currency: from?.currency ?? "EUR", locale });
  if (!from) errors.from = texts.fromError;
  if (!to) errors.to = texts.toError;
  if (!amount || amount <= 0) errors.amount = texts.amountError;
  else if (min !== undefined && amount < min) errors.amount = texts.minError(money(min));
  else if (max !== undefined && amount > max) errors.amount = texts.maxError(money(max));
  else if (from && amount + fee > getSpendable(from)) errors.amount = texts.balanceError;
  const right = from && to && amount && Object.keys(errors).length === 0;
  return {
    errors,
    fee,
    transfer: right
      ? {
          from,
          to,
          amount,
          currency: from.currency,
          fee,
          reference: draft.reference.trim(),
          date: draft.date,
        }
      : null,
  };
}
export const isPlanned = (date: ISODate | null): date is ISODate => date !== null && date > getToday();

// ---------- PIN pad ----------

export interface PinPadLabels {
  title: string;
  /** Read after every key. */
  entered: (count: number, length: number) => string;
  remove: string;
  key: (digit: string) => string;
}
export const PIN_PAD_LABELS: PinPadLabels = {
  title: "Enter your PIN",
  entered: (count, length) => `${count} of ${length} digits`,
  remove: "Remove the last digit",
  key: (digit) => digit,
};
export const BACKSPACE_ICON_PATH = "M9 5h11a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9l-7-7zM12 9l6 6M18 9l-6 6";
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
/** The keys in order; the last one is at the bottom, in the middle. */
export function getPinKeys(shuffle = false, random: () => number = Math.random): string[] {
  const keys = [...DIGITS];
  if (!shuffle) return keys;
  for (let i = keys.length - 1; i > 0; i--) {
    const k = Math.floor(random() * (i + 1));
    [keys[i], keys[k]] = [keys[k]!, keys[i]!];
  }
  return keys;
}
/** The PIN after a key of the keyboard; null when the key does nothing. */
export function getNextPin(pin: string, key: string, length: number): string | null {
  if (key === "Backspace") return pin ? pin.slice(0, -1) : null;
  return /^\d$/.test(key) && pin.length < length ? pin + key : null;
}

// ---------- Approval with a code ----------

export interface ApprovalLabels {
  title: string;
  code: string;
  sentTo: (place: string) => string;
  approve: string;
  reject: string;
  resend: string;
  resendIn: (seconds: number) => string;
  resent: string;
  wrong: string;
  left: (attempts: number) => string;
  blocked: string;
  expired: string;
  approved: string;
}
export const APPROVAL_LABELS: ApprovalLabels = {
  title: "Approve this payment",
  code: "One-time code",
  sentTo: (place) => `We sent a code to ${place}. Never share it, not even with us.`,
  approve: "Approve",
  reject: "This isn't me",
  resend: "Send a new code",
  resendIn: (seconds) => `New code in ${seconds} s`,
  resent: "A new code is on its way.",
  wrong: "That code isn't right.",
  left: (attempts) => (attempts === 1 ? "One try left." : `${attempts} tries left.`),
  blocked: "Too many wrong codes. Ask for a new one.",
  expired: "This code is too old. Ask for a new one.",
  approved: "Approved",
};
export const APPROVED_ICON_PATH = "M20 6 9 17l-5-5";
export const SHIELD_ICON_PATH = "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5";

// ---------- Session ----------

export interface SessionTimeoutLabels {
  title: string;
  text: (time: string) => string;
  stay: string;
  leave: string;
}
export const SESSION_TIMEOUT_LABELS: SessionTimeoutLabels = {
  title: "Are you still there?",
  text: (time) => `To keep your account safe, we sign you out in ${time}.`,
  stay: "Stay signed in",
  leave: "Sign out now",
};
/** "1:05" */
export const formatClock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export interface SessionTimerOptions {
  /** Ms without doing anything until the session ends. */
  timeout: number;
  /** Ms before the end that the warning comes. */
  warning: number;
  /** Tabs that use the same name keep each other alive. */
  storageKey?: string;
  /** Seconds left, while the warning is shown. Null when it isn't. */
  onChange: (secondsLeft: number | null) => void;
  onTimeout: () => void;
}
/**
 * Watches how long nobody did anything. It looks at the clock, so a laptop
 * that was closed for an hour is signed out when it opens.
 */
export function createSessionTimer(options: SessionTimerOptions) {
  const { timeout, warning, storageKey } = options;
  let last = Date.now();
  let shown: number | null = null;
  let ended = false;
  let cancel = () => {};
  const tick = () => {
    cancel();
    if (ended) return;
    last = Math.max(last, Number(readStorage(storageKey)) || 0);
    const left = last + timeout - Date.now();
    if (left <= 0) {
      ended = true;
      show(null);
      options.onTimeout();
      return;
    }
    show(left <= warning ? Math.ceil(left / 1000) : null);
    cancel = delay(tick, left > warning ? Math.min(left - warning, 5000) : left % 1000 || 1000);
  };
  const show = (seconds: number | null) => {
    if (seconds === shown) return;
    shown = seconds;
    options.onChange(seconds);
  };
  const touch = () => {
    last = Date.now();
    writeStorage(storageKey, String(last));
  };
  return {
    start(): void {
      ended = false;
      touch();
      tick();
    },
    /** Somebody did something. Once the warning is there, only `start` helps: they have to say it. */
    activity(): void {
      if (shown === null && !ended && Date.now() - last > 500 && last + timeout - warning > Date.now())
        touch();
    },
    /** Look at the clock now, such as when a tab comes back. */
    check: tick,
    stop(): void {
      ended = true;
      cancel();
    },
  };
}
interface ActivityTarget {
  addEventListener(
    type: string,
    listener: () => void,
    options?: { capture: boolean; passive: boolean },
  ): void;
  removeEventListener(type: string, listener: () => void, options?: { capture: boolean }): void;
}
/** Tells the timer about the mouse, keyboard and touches on the page. Returns the cleanup. */
export function watchActivity(page: ActivityTarget, timer: { activity(): void; check(): void }): () => void {
  const types = ["pointerdown", "pointermove", "keydown", "wheel", "touchmove"];
  for (const type of types) page.addEventListener(type, timer.activity, { capture: true, passive: true });
  page.addEventListener("visibilitychange", timer.check);
  return () => {
    for (const type of types) page.removeEventListener(type, timer.activity, { capture: true });
    page.removeEventListener("visibilitychange", timer.check);
  };
}

// ---------- Identity check ----------

export interface IdentityDocument {
  id: string;
  label: string;
  description?: string;
  /** A passport has one side to upload, an ID card two. */
  sides?: 1 | 2;
}
export const IDENTITY_DOCUMENTS: readonly IdentityDocument[] = [
  { id: "passport", label: "Passport", description: "The page with your photo", sides: 1 },
  { id: "id-card", label: "Identity card", description: "Front and back", sides: 2 },
  { id: "driving-licence", label: "Driving licence", description: "Front and back", sides: 2 },
];
export const IDENTITY_STATUSES = ["open", "checking", "approved", "rejected"] as const;
/** "open": somebody fills it in. The others show how the check goes. */
export type IdentityStatus = (typeof IDENTITY_STATUSES)[number];
export interface IdentityLabels {
  title: string;
  document: string;
  upload: string;
  selfie: string;
  review: string;
  documentTitle: string;
  uploadTitle: string;
  front: string;
  back: string;
  uploadHint: string;
  selfieTitle: string;
  selfieHint: string;
  selfieField: string;
  reviewTitle: string;
  reviewText: string;
  next: string;
  previous: string;
  submit: string;
  checkingTitle: string;
  checkingText: string;
  approvedTitle: string;
  approvedText: string;
  rejectedTitle: string;
  rejectedText: string;
  again: string;
  failed: string;
}
export const IDENTITY_LABELS: IdentityLabels = {
  title: "Identity check",
  document: "Document",
  upload: "Photos",
  selfie: "Selfie",
  review: "Send",
  documentTitle: "Which document do you have with you?",
  uploadTitle: "Take a photo of your document",
  front: "Front",
  back: "Back",
  uploadHint: "All four corners in the photo, and no light shining on it.",
  selfieTitle: "Now a photo of your face",
  selfieHint: "Look straight at the camera, without a hat or sunglasses.",
  selfieField: "Photo of your face",
  reviewTitle: "Is everything easy to read?",
  reviewText: "We compare the photos and delete them when the check is done.",
  next: "Next",
  previous: "Back",
  submit: "Send the photos",
  checkingTitle: "We are checking your photos",
  checkingText: "This takes a few minutes. You can close this page.",
  approvedTitle: "That's you",
  approvedText: "Your identity is confirmed.",
  rejectedTitle: "We couldn't check your photos",
  rejectedText: "Take new photos in good light.",
  again: "Try again",
  failed: "Sending the photos didn't work. Try again.",
};
export type IdentityStep = "document" | "upload" | "selfie" | "review";
export const getIdentitySteps = (selfie: boolean): IdentityStep[] =>
  selfie ? ["document", "upload", "selfie", "review"] : ["document", "upload", "review"];
/** `F` is a File; the core has no types of the browser. */
export interface IdentityFiles<F = unknown> {
  front: F | null;
  back: F | null;
  selfie: F | null;
}
export interface IdentityResult<F = unknown> extends IdentityFiles<F> {
  document: string;
}
/** Can they go on to the next step? */
export function isIdentityStepDone(
  step: IdentityStep,
  document: IdentityDocument | undefined,
  files: IdentityFiles,
): boolean {
  if (step === "document") return !!document;
  if (step === "upload") return !!files.front && (document?.sides !== 2 || !!files.back);
  return step === "selfie" ? !!files.selfie : true;
}

// ---------- Terms ----------

export interface TermsLabels {
  title: string;
  scrollHint: string;
  readAll: string;
  agree: string;
  accept: string;
  decline: string;
}
export const TERMS_LABELS: TermsLabels = {
  title: "Terms and conditions",
  scrollHint: "Scroll to the end to go on.",
  readAll: "You are at the end.",
  agree: "I have read the terms and I agree",
  accept: "Accept",
  decline: "Decline",
};
interface ScrollBoxLike {
  readonly scrollTop: number;
  readonly scrollHeight: number;
  readonly clientHeight: number;
}
/** How far somebody is, from 0 to 1. A text that fits is read at once. */
export function getReadPart(box: ScrollBoxLike): number {
  const room = box.scrollHeight - box.clientHeight;
  // Zoomed pages have half pixels, so the end is a little earlier.
  return room <= 4 ? 1 : box.scrollTop >= room - 4 ? 1 : Math.max(0, box.scrollTop / room);
}

// ---------- Approval trail ----------

export const TRAIL_ACTIONS = [
  "created",
  "changed",
  "checked",
  "approved",
  "rejected",
  "sent",
  "waiting",
] as const;
export type TrailAction = (typeof TRAIL_ACTIONS)[number];
export interface TrailEntry {
  id: string;
  action: TrailAction;
  /** Who did it, or who has to. */
  person: string;
  /** Such as "Finance manager". */
  role?: string;
  /** "2026-12-24T09:30" */
  date?: string;
  note?: string;
  image?: string;
}
export type TrailLabels = Record<TrailAction, string> & { title: string };
export const TRAIL_LABELS: TrailLabels = {
  title: "Approval trail",
  created: "Made by",
  changed: "Changed by",
  checked: "Checked by",
  approved: "Approved by",
  rejected: "Rejected by",
  sent: "Sent by",
  waiting: "Waiting for",
};
export const TRAIL_COLORS: Record<TrailAction, TimelineColor> = {
  created: "primary",
  changed: "info",
  checked: "info",
  approved: "success",
  rejected: "danger",
  sent: "success",
  waiting: "neutral",
};
/** SVG path data (24×24, 2px stroke). */
export const TRAIL_ICON_PATHS: Record<TrailAction, string> = {
  created: "M12 5v14M5 12h14",
  changed: "M4 20h4L19 9l-4-4L4 16z",
  checked: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  approved: "M20 6 9 17l-5-5",
  rejected: "M18 6 6 18M6 6l12 12",
  sent: "M4 12h15M13 6l6 6-6 6",
  waiting: "M12 6v6l4 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
};
/**
 * People who did more than one job, such as making and approving the same
 * payment. Four eyes means two different people.
 */
export function getSamePerson(entries: readonly TrailEntry[]): string | null {
  const makers = new Set(
    entries.filter((one) => /created|changed/.test(one.action)).map((one) => one.person),
  );
  return entries.find((one) => /checked|approved/.test(one.action) && makers.has(one.person))?.person ?? null;
}
