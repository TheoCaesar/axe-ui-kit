import {
  ERROR_PAGE_CLASS,
  ERROR_PAGE_ICON_PATHS,
  ERROR_PAGE_TEXTS,
  cx,
  getErrorPageClassName,
  type ErrorPageCode,
  type ErrorPageOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";

export interface ErrorPageProps extends ErrorPageOptions, Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Which texts and icon to use. */
  code?: ErrorPageCode;
  title?: ReactNode;
  description?: ReactNode;
  /** Your own picture. `false`: none. */
  media?: ReactNode;
  /** Hides the number. */
  hideCode?: boolean;
  /** A number that people can give to support. */
  reference?: ReactNode;
  headingLevel?: 1 | 2 | 3;
  /** A way out: a link home, or a button to try again. */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** What people see when a page can't be shown. */
export function ErrorPage({
  code = "404",
  title,
  description,
  media,
  hideCode = false,
  reference,
  headingLevel = 1,
  size,
  className,
  children,
  ...rest
}: ErrorPageProps) {
  const texts = ERROR_PAGE_TEXTS[code];
  const Heading = `h${headingLevel}` as const;
  return (
    <div {...rest} className={cx(getErrorPageClassName({ size }), className)}>
      {media !== false && (
        <div className={`${ERROR_PAGE_CLASS}__media`}>
          {media ?? (
            <svg
              className={`${ERROR_PAGE_CLASS}__icon`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={ERROR_PAGE_ICON_PATHS[code]} />
            </svg>
          )}
        </div>
      )}
      {!hideCode && code !== "offline" && <p className={`${ERROR_PAGE_CLASS}__code`}>{code}</p>}
      <Heading className={`${ERROR_PAGE_CLASS}__title`}>{title ?? texts.title}</Heading>
      <div className={`${ERROR_PAGE_CLASS}__description`}>{description ?? texts.description}</div>
      {children && <div className={`${ERROR_PAGE_CLASS}__actions`}>{children}</div>}
      {reference && <p className={`${ERROR_PAGE_CLASS}__reference`}>{reference}</p>}
    </div>
  );
}
