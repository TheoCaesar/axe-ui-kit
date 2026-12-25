import {
  SESSION_TIMEOUT_LABELS,
  VISUALLY_HIDDEN_CLASS,
  createSessionTimer,
  formatClock,
  watchActivity,
  type SessionTimeoutLabels,
} from "@nexa-ui/core";
import { useEffect, useRef, useState } from "react";
import { Button } from "../button/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "../dialog/dialog";
import { CircularProgress } from "../progress/progress";
import { useLatest } from "../utils/use-latest";

export interface SessionTimeoutProps {
  /** Seconds without doing anything until somebody is signed out. */
  timeout?: number;
  /** Seconds before the end that the question comes. People need at least 20 (WCAG 2.2.1). */
  warning?: number;
  /** Sign them out here. Also called by "Sign out now". */
  onTimeout: () => void;
  /** They stay. Tell your server, so that it keeps the session too. */
  onStay?: () => void;
  /** Stops the clock, such as while nobody is signed in. */
  disabled?: boolean;
  /** Tabs with the same name keep each other signed in. */
  storageKey?: string;
  labels?: Partial<SessionTimeoutLabels>;
}

/**
 * Asks "Are you still there?" before it signs somebody out. Put it once in your app.
 *
 *   <SessionTimeout timeout={300} warning={60} onTimeout={signOut} onStay={refreshSession} />
 */
export function SessionTimeout({
  timeout = 300,
  warning = 60,
  onTimeout,
  onStay,
  disabled = false,
  storageKey,
  labels,
}: SessionTimeoutProps) {
  const texts = { ...SESSION_TIMEOUT_LABELS, ...labels };
  const [left, setLeft] = useState<number | null>(null);
  const latest = useLatest(onTimeout);
  const timer = useRef<ReturnType<typeof createSessionTimer>>(null);
  useEffect(() => {
    if (disabled) return;
    const one = createSessionTimer({
      timeout: timeout * 1000,
      warning: warning * 1000,
      storageKey,
      onChange: setLeft,
      onTimeout: () => latest.current(),
    });
    timer.current = one;
    const unwatch = watchActivity(document, one);
    one.start();
    return () => {
      unwatch();
      one.stop();
      setLeft(null);
    };
  }, [timeout, warning, storageKey, disabled, latest]);

  const stay = () => {
    timer.current?.start();
    onStay?.();
  };
  const leave = () => {
    timer.current?.stop();
    setLeft(null);
    onTimeout();
  };
  const seconds = left ?? 0;
  return (
    <Dialog open={left !== null} onOpenChange={(open) => !open && stay()}>
      <DialogContent size="sm" role="alertdialog" closeOnBackdropClick={false} showCloseButton={false}>
        <DialogTitle>{texts.title}</DialogTitle>
        <DialogBody className="nexa-session">
          <CircularProgress
            aria-hidden="true"
            value={(seconds / warning) * 100}
            color={seconds <= 10 ? "danger" : "warning"}
            showValue
            formatValue={() => formatClock(seconds)}
          />
          <DialogDescription aria-hidden="true">{texts.text(formatClock(seconds))}</DialogDescription>
          {/* Not every second: that would never stop talking. */}
          <span className={VISUALLY_HIDDEN_CLASS} role="status">
            {texts.text(formatClock(Math.min(warning, Math.ceil(seconds / 10) * 10)))}
          </span>
        </DialogBody>
        <DialogFooter>
          <Button variant="secondary" onClick={leave}>
            {texts.leave}
          </Button>
          <Button data-autofocus="" onClick={stay}>
            {texts.stay}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
