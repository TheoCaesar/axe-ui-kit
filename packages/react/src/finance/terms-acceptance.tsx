import {
  TERMS_LABELS,
  cx,
  getFinanceBoxClassName,
  getReadPart,
  type FinanceBoxOptions,
  type TermsLabels,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";

export interface TermsAcceptanceProps
  extends FinanceBoxOptions, Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Default: "Terms and conditions". */
  title?: ReactNode;
  /** Such as "Version 4, 1 December 2026". */
  version?: ReactNode;
  /** The text. */
  children: ReactNode;
  onAccept: () => void;
  /** Shows a second button. */
  onDecline?: () => void;
  /** Called once, at the end of the text. */
  onRead?: () => void;
  /** People can agree without scrolling to the end. */
  skipReading?: boolean;
  /** Leaves out the checkbox: the button is enough. */
  hideCheckbox?: boolean;
  /** Height of the text. */
  maxHeight?: number | string;
  /** Your server is saving it. */
  loading?: boolean;
  labels?: Partial<TermsLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Terms you have to scroll through before you can accept them.
 *
 *   <TermsAcceptance version="Version 4" onAccept={save}>…</TermsAcceptance>
 */
export function TermsAcceptance({
  title,
  version,
  children,
  onAccept,
  onDecline,
  onRead,
  skipReading,
  hideCheckbox,
  maxHeight = 280,
  loading,
  labels,
  variant,
  bordered,
  className,
  ...rest
}: TermsAcceptanceProps) {
  const texts = { ...TERMS_LABELS, ...labels };
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState(0);
  const [read, setRead] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const measure = () => {
    if (!box.current || box.current.clientHeight === 0) return;
    const next = getReadPart(box.current);
    setPart(next);
    if (next === 1 && !read) {
      setRead(true);
      onRead?.();
    }
  };
  const latest = useRef(measure);
  useEffect(() => {
    latest.current = measure;
  });
  // A short text is read at once, and a rotated phone makes another text short.
  useEffect(() => {
    latest.current();
    if (typeof ResizeObserver === "undefined" || !box.current) return;
    const observer = new ResizeObserver(() => latest.current());
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const open = read || !!skipReading;
  return (
    <div
      role="group"
      aria-labelledby={`${id}title`}
      {...rest}
      className={cx(getFinanceBoxClassName("terms", { variant, bordered }), className)}
    >
      <div className="nexa-terms__header">
        <h2 id={`${id}title`} className="nexa-finance-title">
          {title ?? texts.title}
        </h2>
        {version != null && <span className="nexa-terms__version">{version}</span>}
      </div>
      <div className="nexa-terms__progress" aria-hidden="true">
        <span style={{ "--nexa-terms-part": open ? 1 : part } as CSSProperties} />
      </div>
      <div
        ref={box}
        className="nexa-terms__text"
        style={{ maxHeight }}
        role="region"
        aria-labelledby={`${id}title`}
        tabIndex={0}
        onScroll={measure}
      >
        {children}
      </div>
      {!skipReading && (
        <p id={`${id}hint`} className="nexa-terms__hint" role="status">
          {read ? texts.readAll : texts.scrollHint}
        </p>
      )}
      {!hideCheckbox && (
        <Checkbox
          checked={agreed}
          onCheckedChange={setAgreed}
          disabled={!open}
          aria-describedby={skipReading ? undefined : `${id}hint`}
        >
          {texts.agree}
        </Checkbox>
      )}
      <div className="nexa-finance-actions">
        {onDecline && (
          <Button variant="secondary" onClick={onDecline} disabled={loading}>
            {texts.decline}
          </Button>
        )}
        <Button onClick={onAccept} loading={loading} disabled={!open || (!hideCheckbox && !agreed)}>
          {texts.accept}
        </Button>
      </div>
    </div>
  );
}
