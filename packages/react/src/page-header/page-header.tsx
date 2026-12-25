import {
  PAGE_HEADER_BACK_ICON_PATH,
  cx,
  getPageHeaderClassName,
  toHeadingLevel,
  type HeadingLevel,
  type PageHeaderOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Skeleton } from "../skeleton/skeleton";
import { PathIcon } from "../utils/icon";

export interface PageHeaderProps extends PageHeaderOptions, Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** A Breadcrumb. */
  breadcrumb?: ReactNode;
  /** Text of a link back, such as "All projects". Goes with `backHref` or `onBack`. */
  backLabel?: ReactNode;
  backHref?: string;
  onBack?: () => void;
  /** Icon, logo or Avatar in front of the title. */
  media?: ReactNode;
  /** After the title, such as a status. */
  badge?: ReactNode;
  /** Small facts below: who made it, when. */
  meta?: ReactNode;
  /** Buttons. */
  actions?: ReactNode;
  /** A picture above it. */
  cover?: ReactNode;
  headingLevel?: HeadingLevel;
  /** Shows grey bars instead of the texts. */
  loading?: boolean;
  /** Below everything: Tabs or a FilterBar. */
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

/**
 * The top of a page: where you are, what it is and what you can do.
 *
 *   <PageHeader title="Invoices" description="Everything you sent" actions={<Button>New invoice</Button>} />
 */
export function PageHeader({
  title,
  description,
  breadcrumb,
  backLabel,
  backHref,
  onBack,
  media,
  badge,
  meta,
  actions,
  cover,
  headingLevel = 1,
  loading = false,
  size,
  align,
  sticky,
  variant,
  bordered,
  className,
  children,
  ...rest
}: PageHeaderProps) {
  const Heading = `h${toHeadingLevel(headingLevel)}` as "h1";
  const back = (
    <>
      <PathIcon d={PAGE_HEADER_BACK_ICON_PATH} />
      {backLabel}
    </>
  );
  return (
    <header
      aria-busy={loading || undefined}
      {...rest}
      className={cx(getPageHeaderClassName({ size, align, sticky, variant, bordered }), className)}
    >
      {cover != null && <div className="nexa-page-header__cover">{cover}</div>}
      {(breadcrumb != null || backLabel != null) && (
        <div className="nexa-page-header__nav">
          {backLabel != null &&
            (backHref === undefined ? (
              <button type="button" className="nexa-page-header__back" onClick={onBack}>
                {back}
              </button>
            ) : (
              <a className="nexa-page-header__back" href={backHref} onClick={onBack}>
                {back}
              </a>
            ))}
          {breadcrumb}
        </div>
      )}
      <div className="nexa-page-header__main">
        {media != null && <div className="nexa-page-header__media">{media}</div>}
        <div className="nexa-page-header__text">
          <div className="nexa-page-header__title-row">
            <Heading className="nexa-page-header__title">
              {loading ? <Skeleton variant="text" width="12rem" /> : title}
            </Heading>
            {!loading && badge != null && <div className="nexa-page-header__badges">{badge}</div>}
          </div>
          {loading ? (
            <Skeleton variant="text" width="min(24rem, 90%)" />
          ) : (
            description != null && <p className="nexa-page-header__description">{description}</p>
          )}
          {!loading && meta != null && <div className="nexa-page-header__meta">{meta}</div>}
        </div>
        {actions != null && <div className="nexa-page-header__actions">{actions}</div>}
      </div>
      {children != null && <div className="nexa-page-header__below">{children}</div>}
    </header>
  );
}
