import { delay } from "../utils/timer";

/**
 * Headless CopyButton: puts a text on the clipboard and shows that it worked.
 * It is a Button; this file does the copying and remembers how it went.
 */

export type CopyStatus = "idle" | "copied" | "error";
/** The text, or a function that makes it at the moment of the press. */
export type CopySource = string | (() => string | Promise<string>);

export interface CopyLabels {
  copy: string;
  copied: string;
  error: string;
}
export const COPY_LABELS: CopyLabels = { copy: "Copy", copied: "Copied", error: "Could not copy" };
/** How long "Copied" stays, in ms. */
export const COPY_TIMEOUT = 2000;

/** SVG path data (24×24, 2px stroke). */
export const COPY_ICON_PATHS: Record<CopyStatus, string> = {
  idle: "M9 9h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM4 15a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2",
  copied: "M20 6 9 17l-5-5",
  error: "M12 6v7m0 4.5v.01",
};

export function getCopyLabel(status: CopyStatus, labels: Partial<CopyLabels> = {}): string {
  const texts = { ...COPY_LABELS, ...labels };
  return status === "idle" ? texts.copy : texts[status];
}

const host = globalThis as unknown as {
  navigator?: { clipboard?: { writeText(text: string): Promise<void> } };
  document?: {
    body: { append(node: unknown): void };
    readonly activeElement: { focus?(options?: { preventScroll: boolean }): void } | null;
    createElement(tag: "textarea"): {
      value: string;
      style: { cssText: string };
      select(): void;
      remove(): void;
    };
    execCommand(command: "copy"): boolean;
  };
};

/** Puts a text on the clipboard. Also on http pages, where browsers don't offer the modern way. */
export async function copyText(text: string): Promise<void> {
  const { navigator, document } = host;
  if (navigator?.clipboard) return navigator.clipboard.writeText(text);
  if (!document) throw new Error("There is no clipboard here.");
  const focused = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.style.cssText = "position:fixed;opacity:0";
  document.body.append(field);
  field.select();
  const worked = document.execCommand("copy");
  field.remove();
  focused?.focus?.({ preventScroll: true });
  if (!worked) throw new Error("The browser refused to copy.");
}

export interface CopierOptions {
  getSource: () => CopySource;
  getTimeout?: () => number | undefined;
  onStatus: (status: CopyStatus) => void;
  onCopied?: (text: string) => void;
  onError?: (error: unknown) => void;
}

/** Copies, and goes back to "idle" after a while. */
export function createCopier(options: CopierOptions): { copy: () => Promise<void>; destroy: () => void } {
  let cancel = () => {};
  let destroyed = false;
  const show = (status: CopyStatus) => {
    if (destroyed) return;
    options.onStatus(status);
    cancel();
    cancel = delay(() => options.onStatus("idle"), options.getTimeout?.() ?? COPY_TIMEOUT);
  };
  return {
    async copy() {
      try {
        const source = options.getSource();
        const text = typeof source === "function" ? await source() : source;
        await copyText(text);
        show("copied");
        options.onCopied?.(text);
      } catch (error) {
        show("error");
        options.onError?.(error);
      }
    },
    destroy() {
      destroyed = true;
      cancel();
    },
  };
}
