import {
  SPLITTER_LABELS,
  attachSplitter,
  cx,
  getInitialSplitterSizes,
  getSplitterClassName,
  getSplitterKeyMove,
  getSplitterLimits,
  getSplitterSeparatorAttributes,
  isSplitterCollapsed,
  measureSplitter,
  moveSplitterByKey,
  readSplitterSizes,
  resolveOptions,
  toggleSplitterPanel,
  writeSplitterSizes,
  type SplitterLabels,
  type SplitterOptions,
  type SplitterPanelOptions,
} from "@nexa-ui/core";
import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

export interface SplitterPanelProps extends SplitterPanelOptions, HTMLAttributes<HTMLDivElement> {
  /** What is in it, such as "Files". Names the line after it for screen readers. */
  label?: string;
  ref?: Ref<HTMLDivElement>;
}

/** One panel of a Splitter. It has to be a direct child. */
export function SplitterPanel(props: SplitterPanelProps) {
  const rest = { ...props };
  // The Splitter reads these.
  for (const rule of ["defaultSize", "min", "max", "collapsible", "collapsedSize", "label"] as const)
    delete rest[rule];
  return <div {...rest} className={cx("nexa-splitter__panel", props.className)} />;
}

export interface SplitterProps extends SplitterOptions, HTMLAttributes<HTMLDivElement> {
  /** Sizes in percent, one per panel (controlled). Together 100. */
  sizes?: readonly number[];
  /** Called while a line moves. */
  onSizesChange?: (sizes: readonly number[]) => void;
  /** Called once, when somebody lets go. */
  onResizeEnd?: (sizes: readonly number[]) => void;
  /** Remembers the sizes in this browser, under this name. */
  storageKey?: string;
  labels?: Partial<SplitterLabels>;
  ref?: Ref<HTMLDivElement>;
}

const UNSET: readonly number[] = [];

/**
 * Panels with a line between them that people can move. It fills its parent, so give that a height.
 *
 *   <Splitter storageKey="mail">
 *     <SplitterPanel label="Folders" defaultSize={25} min="180px" collapsible>…</SplitterPanel>
 *     <SplitterPanel>…</SplitterPanel>
 *   </Splitter>
 */
export function Splitter({
  orientation = "horizontal",
  handle,
  stackBelow,
  bordered,
  disabled,
  sizes: sizesProp,
  onSizesChange,
  onResizeEnd,
  storageKey,
  labels,
  className,
  children,
  ...rest
}: SplitterProps) {
  const options: SplitterOptions = { orientation, handle, stackBelow, bordered, disabled };
  const texts = resolveOptions(SPLITTER_LABELS, labels);
  const id = useId();
  const panels = Children.toArray(children).filter((child) =>
    isValidElement(child),
  ) as ReactElement<SplitterPanelProps>[];
  const rules: SplitterPanelOptions[] = panels.map((panel) => panel.props);
  const initial = getInitialSplitterSizes(rules);
  const [saved, setSizes] = useControllableState<readonly number[]>({
    value: sizesProp,
    defaultValue: UNSET,
    onChange: onSizesChange,
  });
  // Another number of panels: start again.
  const sizes = saved.length === panels.length ? saved : initial;
  const boxRef = useRef<HTMLDivElement>(null);
  /** The last sizes while everything was open. */
  const restore = useRef<readonly number[]>(initial);

  const isRtl = () => !!boxRef.current && getComputedStyle(boxRef.current).direction === "rtl";
  const getLimits = () => getSplitterLimits(rules, measureSplitter(boxRef.current!, orientation));
  const save = (next: readonly number[]) => {
    writeSplitterSizes(storageKey, next);
    onResizeEnd?.(next);
  };
  /** Between two renders the pointer can be ahead of React. */
  const now = useRef(sizes);
  useLayoutEffect(() => {
    now.current = sizes;
  });
  const change = (next: readonly number[]) => {
    now.current = next;
    setSizes(next);
  };

  // After the first render: the server doesn't know what this browser remembers.
  const count = panels.length;
  useLayoutEffect(() => {
    const stored = readSplitterSizes(storageKey, count);
    if (stored) setSizes(stored);
    // Only at the start.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, count]);

  const latest = useLatest({ options, rules, change, save, isRtl });
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    return attachSplitter(box, {
      getOptions: () => latest.current.options,
      getPanels: () => latest.current.rules,
      getSizes: () => now.current,
      setSizes: (next) => latest.current.change(next),
      isRtl: () => latest.current.isRtl(),
      onResizeStart: () => {
        const limits = getSplitterLimits(
          latest.current.rules,
          measureSplitter(box, latest.current.options.orientation),
        );
        if (!now.current.some((size, i) => isSplitterCollapsed(size, limits[i])))
          restore.current = now.current;
      },
      onResizeEnd: () => latest.current.save(now.current),
    });
  }, [latest]);

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    if (disabled || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const move = getSplitterKeyMove(event, { orientation, rtl: isRtl() });
    if (move === null) return;
    event.preventDefault();
    const limits = getLimits();
    const closed = sizes.some((size, i) => isSplitterCollapsed(size, limits[i]));
    if (!closed) restore.current = sizes;
    const next =
      move === "toggle"
        ? toggleSplitterPanel(sizes, limits, index, restore.current)
        : moveSplitterByKey(sizes, limits, index, move);
    if (next.every((size, i) => size === sizes[i])) return;
    change(next);
    save(next);
  };
  const reset = () => {
    if (disabled) return;
    change(initial);
    save(initial);
  };

  return (
    <div {...rest} className={cx(getSplitterClassName(options), className)}>
      <div className="nexa-splitter__panels" ref={boxRef}>
        {panels.map((panel, index) => {
          const { min, max, collapsible, collapsedSize, label, style } = panel.props;
          const size = sizes[index]!;
          const shut = !!collapsible && size <= (Number.parseFloat(String(collapsedSize ?? 0)) || 0) + 0.01;
          const side = orientation === "horizontal" ? "Width" : "Height";
          const panelId = panel.props.id ?? `${id}-${index}`;
          return (
            <Fragment key={panel.key ?? index}>
              <SplitterPanel
                {...panel.props}
                id={panelId}
                data-collapsed={shut ? (size === 0 ? "empty" : "") : undefined}
                style={
                  {
                    "--nexa-splitter-size": size,
                    // Pixels stay pixels when the window gets smaller.
                    [`min${side}`]: typeof min === "string" && !shut ? min : undefined,
                    [`max${side}`]: typeof max === "string" ? max : undefined,
                    ...style,
                  } as CSSProperties
                }
              />
              {index < panels.length - 1 && (
                <div
                  className="nexa-splitter__separator"
                  {...getSplitterSeparatorAttributes(index, size, options, panel.props)}
                  aria-label={texts.resize(label ?? "")}
                  aria-controls={panelId}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  onDoubleClick={reset}
                >
                  <span className="nexa-splitter__grip" aria-hidden="true" />
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
