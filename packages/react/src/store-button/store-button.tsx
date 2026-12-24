import {
  STORE_BUTTON_CLASS,
  STORE_BUTTON_VIEWS,
  cx,
  getLinkAttributes,
  getStoreButtonClassName,
  type StoreButtonOptions,
  type StoreButtonStore,
} from "@nexa-ui/core";
import type { AnchorHTMLAttributes, Ref } from "react";

export interface StoreButtonProps
  extends StoreButtonOptions, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  store: StoreButtonStore;
  /** The page of your app in that store. */
  href: string;
  /** The small text above the name, for another language. */
  overline?: string;
  ref?: Ref<HTMLAnchorElement>;
}

/** "Download on the App Store" and the like. */
export function StoreButton({
  store,
  variant,
  size,
  overline,
  href,
  target = "_blank",
  rel,
  className,
  ...rest
}: StoreButtonProps) {
  const view = STORE_BUTTON_VIEWS[store];
  return (
    <a
      {...rest}
      {...getLinkAttributes({ href, target, rel })}
      className={cx(getStoreButtonClassName({ variant, size }), className)}
    >
      <svg className={`${STORE_BUTTON_CLASS}__logo`} viewBox="0 0 24 24" aria-hidden="true">
        <path d={view.icon} />
      </svg>
      <span className={`${STORE_BUTTON_CLASS}__text`}>
        <span className={`${STORE_BUTTON_CLASS}__overline`}>{overline ?? view.overline}</span>{" "}
        <span className={`${STORE_BUTTON_CLASS}__name`}>{view.name}</span>
      </span>
    </a>
  );
}
