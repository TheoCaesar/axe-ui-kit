import {
  VISUALLY_HIDDEN_CLASS,
  cleanAccountNumber,
  cx,
  getMaskedNumber,
  type MaskOptions,
  type MaskedNumberLabels,
} from "@nexa-ui/core";
import { useEffect, type HTMLAttributes, type Ref } from "react";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

export interface MaskedNumberProps
  extends Omit<MaskOptions, "short">, Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The number of an account or card, with or without spaces. */
  value: string;
  /** Controlled: is the whole number shown? */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Hides it again after this many ms. */
  hideAfter?: number;
  /** No button to show it. */
  hideToggle?: boolean;
  /** A button that copies the whole number. */
  copyable?: boolean;
  onCopied?: (text: string) => void;
  /** A thin line around it. */
  bordered?: boolean;
  labels?: Partial<MaskedNumberLabels>;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A number with dots, except for the end. People can show it and copy it.
 *
 *   <MaskedNumber value="NL91ABNA0417164300" copyable />
 */
export function MaskedNumber({
  value,
  visibleEnd,
  visibleStart,
  groupSize,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  hideAfter,
  hideToggle,
  copyable,
  onCopied,
  bordered,
  labels,
  className,
  ...rest
}: MaskedNumberProps) {
  const [revealed, setRevealed] = useControllableState({
    value: revealedProp,
    defaultValue: defaultRevealed,
    onChange: onRevealedChange,
  });
  useEffect(() => {
    if (!revealed || !hideAfter) return;
    const timer = setTimeout(() => setRevealed(false), hideAfter);
    return () => clearTimeout(timer);
  }, [revealed, hideAfter, setRevealed]);
  const view = getMaskedNumber(value, revealed, { visibleEnd, visibleStart, groupSize, bordered }, labels);
  return (
    <span {...rest} className={cx(view.className, className)}>
      <span className="nexa-masked-number__text" aria-hidden="true">
        {view.text}
      </span>
      <span className={VISUALLY_HIDDEN_CLASS}>{view.spoken}</span>
      {!hideToggle && (
        <Button
          size="sm"
          variant="ghost"
          iconOnly
          aria-label={view.toggleLabel}
          onClick={() => setRevealed(!revealed)}
        >
          <PathIcon d={view.iconPath} />
        </Button>
      )}
      {copyable && (
        <CopyButton
          size="sm"
          variant="ghost"
          iconOnly
          value={cleanAccountNumber(value)}
          labels={{ copy: view.labels.copy, copied: view.labels.copied }}
          onCopied={onCopied}
        />
      )}
    </span>
  );
}
