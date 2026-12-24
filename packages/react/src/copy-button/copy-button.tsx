import {
  COPY_ICON_PATHS,
  VISUALLY_HIDDEN_CLASS,
  createCopier,
  cx,
  getCopyLabel,
  type CopyLabels,
  type CopySource,
  type CopyStatus,
} from "@nexa-ui/core";
import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button";
import { PathIcon } from "../utils/icon";
import { useLatest } from "../utils/use-latest";

export interface CopyButtonProps extends Omit<ButtonProps, "value" | "children" | "onError"> {
  /** The text to copy, or a function that makes it when the button is pressed. */
  value: CopySource;
  labels?: Partial<CopyLabels>;
  /** How long "Copied" stays, in ms. */
  timeout?: number;
  onCopied?: (text: string) => void;
  onError?: (error: unknown) => void;
}

/** Copies a text, and shows a tick when that worked. */
export function CopyButton({
  value,
  labels,
  timeout,
  onCopied,
  onError,
  iconOnly = false,
  variant = "secondary",
  className,
  onClick,
  ...rest
}: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const latest = useLatest({ value, timeout, onCopied, onError });
  const copier = useRef<ReturnType<typeof createCopier>>(null);

  useEffect(() => {
    const own = createCopier({
      getSource: () => latest.current.value,
      getTimeout: () => latest.current.timeout,
      onStatus: setStatus,
      onCopied: (text) => latest.current.onCopied?.(text),
      onError: (error) => latest.current.onError?.(error),
    });
    copier.current = own;
    return () => own.destroy();
  }, [latest]);

  const label = getCopyLabel(status, labels);
  return (
    <>
      <Button
        aria-label={iconOnly ? getCopyLabel("idle", labels) : undefined}
        {...rest}
        variant={variant}
        iconOnly={iconOnly}
        data-status={status}
        className={cx("nexa-copy-button", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) void copier.current?.copy();
        }}
      >
        <PathIcon d={COPY_ICON_PATHS[status]} />
        {!iconOnly && label}
      </Button>
      {/* Next to the button, because screen readers don't look for news inside one. */}
      <span className={VISUALLY_HIDDEN_CLASS} role="status">
        {status !== "idle" && label}
      </span>
    </>
  );
}
