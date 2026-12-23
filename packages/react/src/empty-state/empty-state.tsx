import {
  EMPTY_STATE_ICON_PATHS,
  cx,
  getEmptyStateAttributes,
  getEmptyStateClassName,
  getEmptyStateHeadingAttributes,
  resolveEmptyStateOptions,
  type EmptyStateOptions,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { PathIcon } from "../utils/icon";

export interface EmptyStateProps
  extends EmptyStateOptions, Omit<HTMLAttributes<HTMLDivElement>, "title" | "role"> {
  /** What is going on, in a few words. */
  title?: ReactNode;
  /** Why it is empty, or what to do now. */
  children?: ReactNode;
  /** Your own icon or picture, or `false` for none. Default: the icon of the `kind`. */
  icon?: ReactNode | false;
  /** Buttons to do something about it. */
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Shown where there is nothing to show yet.
 *
 *   <EmptyState title="No projects yet" action={<Button>New project</Button>}>
 *     Projects keep your files and people together.
 *   </EmptyState>
 *   <EmptyState kind="search" title="Nothing found" announce>Try another word.</EmptyState>
 */
export function EmptyState({
  kind,
  variant,
  size,
  align,
  headingLevel,
  announce,
  title,
  children,
  icon,
  action,
  className,
  ...rest
}: EmptyStateProps) {
  const options: EmptyStateOptions = { kind, variant, size, align, headingLevel, announce };
  return (
    <div
      {...rest}
      {...getEmptyStateAttributes(options)}
      className={cx(getEmptyStateClassName(options), className)}
    >
      {icon !== false && (
        <div
          className={cx("nexa-empty-state__icon", icon == null && "nexa-empty-state__icon--default")}
          aria-hidden="true"
        >
          {icon ?? <PathIcon d={EMPTY_STATE_ICON_PATHS[resolveEmptyStateOptions(options).kind]} />}
        </div>
      )}
      {title != null && (
        <div className="nexa-empty-state__title" {...getEmptyStateHeadingAttributes(options)}>
          {title}
        </div>
      )}
      {children != null && <div className="nexa-empty-state__description">{children}</div>}
      {action != null && <div className="nexa-empty-state__actions">{action}</div>}
    </div>
  );
}
