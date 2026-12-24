import {
  IMAGE_CLASS,
  IMAGE_FALLBACK_ICON_PATH,
  IMAGE_FALLBACK_LABEL,
  cx,
  getImageClassName,
  getImageRatio,
  getImageStatus,
  type ImageOptions,
  type ImageStatus,
} from "@nexa-ui/core";
import { useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { PathIcon } from "../utils/icon";

export interface ImageProps extends ImageOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  src: string;
  /** Another picture for the dark theme. The browser only loads the one that is on screen. */
  darkSrc?: string;
  /** What is on the picture. Use an empty text when it is only decoration. */
  alt: string;
  /** Width by height: "16/9", "1:1" or 1.5. The place is then kept while the picture loads. */
  ratio?: number | string;
  srcSet?: string;
  sizes?: string;
  /** Loads the picture right away, for what is on screen at the start. Others wait until you scroll near. */
  eager?: boolean;
  /** In place of the message when the picture can't be loaded. */
  fallback?: ReactNode;
  fallbackLabel?: string;
  /** Below the picture. */
  caption?: ReactNode;
  onStatusChange?: (status: ImageStatus) => void;
  ref?: Ref<HTMLElement>;
}

/** A picture that keeps its place while it loads, and has an answer when that fails. */
export function Image({ src, darkSrc, ...props }: ImageProps) {
  // Another picture starts all over.
  return <ImageView key={`${src} ${darkSrc}`} src={src} darkSrc={darkSrc} {...props} />;
}

function ImageView({
  src,
  darkSrc,
  alt,
  ratio,
  srcSet,
  sizes,
  eager = false,
  fallback,
  fallbackLabel = IMAGE_FALLBACK_LABEL,
  caption,
  onStatusChange,
  fit,
  radius,
  bordered,
  className,
  ref,
  ...rest
}: ImageProps) {
  const [status, setStatus] = useState<ImageStatus>("loading");
  const change = (next: ImageStatus) => {
    if (next === status) return;
    setStatus(next);
    onStatusChange?.(next);
  };
  const Root = caption ? "figure" : "div";
  const image = (source: string, theme?: "light" | "dark") => (
    <img
      key={theme}
      className={cx(`${IMAGE_CLASS}__img`, theme && `${IMAGE_CLASS}__img--${theme}`)}
      alt={alt}
      sizes={sizes}
      srcSet={theme === "dark" ? undefined : srcSet}
      loading={eager && !darkSrc ? "eager" : "lazy"}
      src={source}
      // One from the cache, or from the server, can be done before React listens.
      ref={(element) => {
        if (element?.complete && element.currentSrc) change(getImageStatus(element));
      }}
      onLoad={() => change("loaded")}
      onError={() => change("error")}
    />
  );
  return (
    <Root
      {...rest}
      ref={ref as Ref<HTMLDivElement>}
      data-status={status}
      className={cx(getImageClassName({ fit, radius, bordered }), className)}
    >
      <div className={`${IMAGE_CLASS}__frame`} style={{ aspectRatio: getImageRatio(ratio) }}>
        {darkSrc ? [image(src, "light"), image(darkSrc, "dark")] : image(src)}
        {status === "error" &&
          (fallback ?? (
            <div
              className={`${IMAGE_CLASS}__fallback`}
              role={alt ? "img" : undefined}
              aria-label={alt || undefined}
            >
              <PathIcon d={IMAGE_FALLBACK_ICON_PATH} />
              <span>{fallbackLabel}</span>
            </div>
          ))}
      </div>
      {caption && <figcaption className={`${IMAGE_CLASS}__caption`}>{caption}</figcaption>}
    </Root>
  );
}
