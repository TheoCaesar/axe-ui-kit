import {
  INFINITE_SCROLL_CLASS,
  INFINITE_SCROLL_DISTANCE,
  INFINITE_SCROLL_LABELS,
  cx,
  findScrollParent,
  getInfiniteScrollView,
  watchVisible,
  type InfiniteScrollLabels,
  type InfiniteScrollMode,
} from "@nexa-ui/core";
import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Button } from "../button/button";
import { Loader } from "../loader/loader";
import { useLatest } from "../utils/use-latest";

export interface InfiniteScrollProps extends Omit<HTMLAttributes<HTMLDivElement>, "onError"> {
  /** Loads the next part. Return a promise and the component shows by itself that it is loading, or that it failed. */
  onLoadMore: () => void | Promise<unknown>;
  /** Is there more to load? */
  hasMore: boolean;
  /** For when you keep track of it yourself. */
  loading?: boolean;
  /** For when you keep track of it yourself. */
  error?: boolean;
  /** "auto": while scrolling. "button": only after a press. */
  mode?: InfiniteScrollMode;
  /** Load this many times by itself, and then show the button. Good when something is below the list. */
  autoLoads?: number;
  /** Starts this many px before the end is in view. */
  distance?: number;
  labels?: Partial<InfiniteScrollLabels>;
  /** In place of the moving dots. */
  loader?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** Loads more when you come near the end of a list. */
export function InfiniteScroll({
  onLoadMore,
  hasMore,
  loading = false,
  error = false,
  mode,
  autoLoads,
  distance = INFINITE_SCROLL_DISTANCE,
  labels,
  loader,
  className,
  children,
  ...rest
}: InfiniteScrollProps) {
  const markRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loads, setLoads] = useState(0);
  const texts = { ...INFINITE_SCROLL_LABELS, ...labels };
  const view = getInfiniteScrollView({
    hasMore,
    loading: loading || pending,
    error: error || failed,
    mode,
    autoLoads,
    loads,
  });

  const load = () => {
    setFailed(false);
    setLoads((n) => n + 1);
    const result = onLoadMore();
    if (!(result instanceof Promise)) return;
    setPending(true);
    result.then(
      () => setPending(false),
      () => {
        setPending(false);
        setFailed(true);
      },
    );
  };
  const latest = useLatest(load);

  useEffect(() => {
    const mark = markRef.current;
    if (view !== "auto" || !mark) return;
    return watchVisible(mark, {
      onVisible: () => latest.current(),
      distance,
      root: findScrollParent(mark),
      // A short part can leave the end in view. Then it loads the next one too.
      repeat: true,
    });
  }, [view, distance, latest]);

  const statusClass = `${INFINITE_SCROLL_CLASS}__status`;
  return (
    <div {...rest} className={cx(INFINITE_SCROLL_CLASS, className)}>
      {children}
      <div ref={markRef} className={`${INFINITE_SCROLL_CLASS}__mark`} aria-hidden="true" />
      <div className={`${INFINITE_SCROLL_CLASS}__foot`}>
        <div role="status" className={cx(statusClass, view === "error" && `${statusClass}--error`)}>
          {view === "loading" && (
            <>
              {loader ?? <Loader label="" />}
              <span>{texts.loading}</span>
            </>
          )}
          {view === "error" && texts.error}
          {view === "end" && texts.end}
        </div>
        {(view === "button" || view === "error") && (
          <Button variant="secondary" size={view === "error" ? "sm" : "md"} onClick={load}>
            {view === "error" ? texts.retry : texts.more}
          </Button>
        )}
      </div>
    </div>
  );
}
