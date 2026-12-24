import {
  LOADING_OVERLAY_CLASS,
  LOADING_OVERLAY_DELAY,
  LOADING_OVERLAY_LABEL,
  cx,
  getLoadingOverlayClassName,
  setBusy,
  type LoadingOverlayOptions,
} from "@nexa-ui/core";
import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { Loader } from "../loader/loader";

export interface LoadingOverlayProps extends LoadingOverlayOptions, HTMLAttributes<HTMLDivElement> {
  loading: boolean;
  /** What is going on: "Saving…". */
  label?: string;
  /** In place of the moving dots. */
  loader?: ReactNode;
  /** Waits this long before it shows, in ms, so that something fast doesn't flicker. */
  delay?: number;
  ref?: Ref<HTMLDivElement>;
}

/** A veil over a part of the page while it is busy. Nothing below it can be used. */
export function LoadingOverlay({
  loading,
  label = LOADING_OVERLAY_LABEL,
  loader,
  delay = LOADING_OVERLAY_DELAY,
  veil,
  blur,
  fullScreen,
  className,
  children,
  ...rest
}: LoadingOverlayProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (loading && contentRef.current) return setBusy(contentRef.current, document);
  }, [loading]);
  return (
    <div {...rest} className={cx(getLoadingOverlayClassName({ veil, blur, fullScreen }), className)}>
      <div ref={contentRef} className={`${LOADING_OVERLAY_CLASS}__content`}>
        {children}
      </div>
      <div className={`${LOADING_OVERLAY_CLASS}__status`} role="status">
        {loading && (
          <div
            className={`${LOADING_OVERLAY_CLASS}__veil`}
            style={{ "--nexa-overlay-delay": `${delay}ms` } as CSSProperties}
          >
            <div className={`${LOADING_OVERLAY_CLASS}__box`}>
              {loader ?? <Loader label="" />}
              {label && <span>{label}</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
