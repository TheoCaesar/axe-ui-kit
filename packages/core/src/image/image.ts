import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Image: keeps its place while loading, and has an answer when it fails.
 *
 *   figure.nexa-image                     data-status="loading" | "loaded" | "error"
 *     div.nexa-image__frame               the proportions and the corners
 *       img.nexa-image__img               --light and --dark when there are two
 *       div.nexa-image__fallback
 *     figcaption.nexa-image__caption
 */

export const IMAGE_FITS = ["cover", "contain", "fill"] as const;
export const IMAGE_RADII = ["none", "sm", "md", "lg", "full"] as const;
/** "cover" fills the frame and cuts off the rest; "contain" shows all of it. */
export type ImageFit = (typeof IMAGE_FITS)[number];
export type ImageRadius = (typeof IMAGE_RADII)[number];
export type ImageStatus = "loading" | "loaded" | "error";

export interface ImageOptions {
  fit?: ImageFit;
  radius?: ImageRadius;
  /** A thin line around it, for a picture with the colour of the page. */
  bordered?: boolean;
}
export const IMAGE_DEFAULTS: Required<ImageOptions> = { fit: "cover", radius: "md", bordered: false };
export const IMAGE_CLASS = "nexa-image";
export const IMAGE_FALLBACK_LABEL = "This picture could not be loaded";
export const IMAGE_FALLBACK_ICON_PATH =
  "M2 2l20 20M10.4 5H20a1 1 0 0 1 1 1v9.6M17 19H4a1 1 0 0 1-1-1V6a1 1 0 0 1 .3-.7M3 16l5-5 8 8M15 9h.01";

export function getImageClassName(options: ImageOptions = {}): string {
  const o = resolveOptions(IMAGE_DEFAULTS, options);
  return cx(
    IMAGE_CLASS,
    `${IMAGE_CLASS}--${o.fit}`,
    `${IMAGE_CLASS}--radius-${o.radius}`,
    o.bordered && `${IMAGE_CLASS}--bordered`,
  );
}

/** For CSS `aspect-ratio`: 1.5, "16/9" or "16:9". */
export function getImageRatio(ratio: number | string | null | undefined): string | undefined {
  if (ratio === null || ratio === undefined || ratio === "") return undefined;
  return String(ratio).replace(":", " / ");
}

/** A picture from the cache can be ready before anyone listens for `load`. */
export function getImageStatus(image: {
  readonly complete: boolean;
  readonly naturalWidth: number;
}): ImageStatus {
  if (!image.complete) return "loading";
  return image.naturalWidth > 0 ? "loaded" : "error";
}
