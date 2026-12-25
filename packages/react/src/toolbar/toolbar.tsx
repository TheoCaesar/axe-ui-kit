import {
  TOOLBAR_LABELS,
  TOOLBAR_MORE_ICON_PATH,
  attachToolbar,
  attachToolbarOverflow,
  cx,
  getToolbarClassName,
  resolveOptions,
  type ButtonVariant,
  type ToolbarLabels,
  type ToolbarOptions,
} from "@nexa-ui/core";
import { useEffect, useMemo, useRef, useState, type HTMLAttributes, type Ref } from "react";
import { ButtonGroupContext } from "../button-group/context";
import { Button } from "../button/button";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useLatest } from "../utils/use-latest";
import { ToolbarContext } from "./context";

export interface ToolbarProps extends ToolbarOptions, HTMLAttributes<HTMLDivElement> {
  /** Look of the Buttons in it. */
  buttonVariant?: ButtonVariant;
  labels?: Partial<ToolbarLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Buttons, toggles and fields that belong together. One Tab stop; the arrow keys go through it.
 *
 *   <Toolbar aria-label="Text">
 *     <ToggleGroup aria-label="Style" selection="multiple">…</ToggleGroup>
 *     <ToolbarSeparator />
 *     <Button>Insert</Button>
 *   </Toolbar>
 */
export function Toolbar({
  size = "md",
  orientation = "horizontal",
  overflow = "wrap",
  fit,
  variant,
  bordered,
  buttonVariant = "ghost",
  labels,
  className,
  children,
  ref,
  ...rest
}: ToolbarProps) {
  const options: ToolbarOptions = { size, orientation, overflow, fit, variant, bordered };
  const texts = resolveOptions(TOOLBAR_LABELS, labels);
  const barRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);
  const merged = useMemo(() => mergeRefs(barRef, ref), [ref]);
  const [hidden, setHidden] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const latest = useLatest(options);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    return attachToolbar(
      bar,
      () => latest.current,
      () => getComputedStyle(bar).direction === "rtl",
    );
  }, [latest]);
  const measures = overflow === "more" && orientation === "horizontal";
  useEffect(() => {
    const items = itemsRef.current;
    if (!measures || expanded || !items) return;
    return attachToolbarOverflow(items, {
      getGap: () => Number.parseFloat(getComputedStyle(items).columnGap) || 0,
      isExpanded: () => false,
      onChange: setHidden,
    });
  }, [measures, expanded]);

  const forButtons = useMemo(() => ({ variant: buttonVariant, size }), [buttonVariant, size]);
  return (
    <div
      role="toolbar"
      aria-orientation={orientation}
      {...rest}
      ref={merged}
      className={cx(getToolbarClassName(options, expanded), className)}
    >
      <ToolbarContext value={true}>
        <ButtonGroupContext value={forButtons}>
          <div className="nexa-toolbar__items" ref={itemsRef}>
            {children}
          </div>
          {measures && (
            <Button
              iconOnly
              className="nexa-toolbar__more"
              // Its room stays, or the bar would keep changing its mind about what fits.
              style={{ visibility: hidden > 0 || expanded ? undefined : "hidden" }}
              aria-label={expanded ? texts.less : texts.more}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              <PathIcon d={TOOLBAR_MORE_ICON_PATH} />
            </Button>
          )}
        </ButtonGroupContext>
      </ToolbarContext>
    </div>
  );
}

type PartProps = HTMLAttributes<HTMLDivElement> & { ref?: Ref<HTMLDivElement> };

/** Buttons closer together. Give it an `aria-label`. */
export function ToolbarGroup({ className, ...rest }: PartProps) {
  return <div role="group" {...rest} className={cx("nexa-toolbar__group", className)} />;
}
/** A thin line. */
export function ToolbarSeparator({ className, ...rest }: PartProps) {
  return <div role="separator" {...rest} className={cx("nexa-toolbar__separator", className)} />;
}
/** Pushes what follows to the end. */
export function ToolbarSpacer({ className, ...rest }: PartProps) {
  return <div aria-hidden="true" {...rest} className={cx("nexa-toolbar__spacer", className)} />;
}
/** A short text, such as "3 selected". */
export function ToolbarText({
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { ref?: Ref<HTMLSpanElement> }) {
  return <span {...rest} className={cx("nexa-toolbar__text", className)} />;
}
