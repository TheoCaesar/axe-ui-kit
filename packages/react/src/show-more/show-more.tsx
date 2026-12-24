import {
  SHOW_MORE_CLASS,
  SHOW_MORE_LABELS,
  TRUNCATED_CLASS,
  TRUNCATED_LABELS,
  attachShowMore,
  cx,
  focusShowMoreRow,
  getLinkClassName,
  getNextShown,
  watchTruncation,
  type ShowMoreLabels,
  type TruncatedLabels,
} from "@nexa-ui/core";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Button, type ButtonProps } from "../button/button";
import { useControllableState } from "../utils/use-controllable-state";

export interface TruncatedTextProps extends HTMLAttributes<HTMLDivElement> {
  /** How many lines to show. */
  lines?: number;
  labels?: Partial<TruncatedLabels>;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  ref?: Ref<HTMLDivElement>;
}

/** The first lines of a long text. The button is only there when the text doesn't fit. */
export function TruncatedText({
  lines = 3,
  labels,
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  className,
  style,
  children,
  ...rest
}: TruncatedTextProps) {
  const [expanded, setExpanded] = useControllableState({
    value: expandedProp,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
  });
  const [truncated, setTruncated] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const texts = { ...TRUNCATED_LABELS, ...labels };

  // While all of it shows there is nothing to measure; the button then stays as it was.
  useLayoutEffect(
    () => (expanded || !textRef.current ? undefined : watchTruncation(textRef.current, setTruncated)),
    [expanded, lines, children],
  );

  return (
    <div
      {...rest}
      className={cx(TRUNCATED_CLASS, className)}
      style={{ "--nexa-lines": lines, ...style } as CSSProperties}
      data-expanded={expanded ? "" : undefined}
    >
      <div ref={textRef} id={id} className={`${TRUNCATED_CLASS}__text`}>
        {children}
      </div>
      {(truncated || expanded) && (
        <button
          type="button"
          className={getLinkClassName({ underline: "hover" })}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? texts.less : texts.more}
        </button>
      )}
    </div>
  );
}

export interface ShowMoreProps extends HTMLAttributes<HTMLDivElement> {
  /** How many rows to show at first. */
  initial?: number;
  /** How many to add with each press. Default: all of them. */
  step?: number;
  labels?: Partial<ShowMoreLabels>;
  /** The look of the button. */
  buttonProps?: Pick<ButtonProps, "variant" | "size" | "color" | "fullWidth">;
  onShownChange?: (shown: number) => void;
  /** One list (`<ul>`, List, a table body…), or the rows themselves. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** The first rows of a list, and a button for the rest. */
export function ShowMore({
  initial = 5,
  step,
  labels,
  buttonProps,
  onShownChange,
  className,
  children,
  ...rest
}: ShowMoreProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const focusRow = useRef<number | null>(null);
  const [shown, setShown] = useState(initial);
  const [total, setTotal] = useState(0);
  const id = useId();
  const texts = { ...SHOW_MORE_LABELS, ...labels };

  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const stop = attachShowMore(box, shown, setTotal);
    if (focusRow.current !== null) focusShowMoreRow(box, focusRow.current);
    focusRow.current = null;
    return stop;
  }, [shown]);

  const show = (next: number, focus: number | null) => {
    focusRow.current = focus;
    setShown(next);
    onShownChange?.(Math.min(next, total));
  };
  const rest_ = Math.max(0, total - shown);
  const next = getNextShown(shown, total, step);
  return (
    <div {...rest} className={cx(SHOW_MORE_CLASS, className)}>
      <div ref={boxRef} id={id} className={`${SHOW_MORE_CLASS}__items`}>
        {children}
      </div>
      {total > initial && (
        <div className={`${SHOW_MORE_CLASS}__actions`}>
          {rest_ > 0 ? (
            <Button
              variant="secondary"
              {...buttonProps}
              aria-expanded={false}
              aria-controls={id}
              // Rows that come later show too when somebody asked for all of them.
              onClick={() => show(next === total ? Infinity : next, shown)}
            >
              {texts.more(next - shown)}
            </Button>
          ) : (
            <Button
              variant="secondary"
              {...buttonProps}
              aria-expanded
              aria-controls={id}
              onClick={() => show(initial, null)}
            >
              {texts.less}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
