import {
  SKIP_LINK_CLASS,
  SKIP_LINK_LABEL,
  cx,
  focusJumpTarget,
  getVisuallyHiddenClassName,
} from "@nexa-ui/core";
import type { AnchorHTMLAttributes, HTMLAttributes, Ref } from "react";

export interface SkipLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** The id of the main part of the page: "#main". */
  href: string;
  ref?: Ref<HTMLAnchorElement>;
}

/** Jumps past the menu. Put it first in the page; it shows up when somebody reaches it with the Tab key. */
export function SkipLink({ href, className, onClick, children = SKIP_LINK_LABEL, ...rest }: SkipLinkProps) {
  return (
    <a
      {...rest}
      href={href}
      className={cx(SKIP_LINK_CLASS, className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && focusJumpTarget(document, href)) event.preventDefault();
      }}
    >
      {children}
    </a>
  );
}

export interface VisuallyHiddenProps extends HTMLAttributes<HTMLElement> {
  /** "div" when there are blocks in it. */
  as?: "span" | "div";
  /** Shows it while it, or something in it, has the focus. */
  focusable?: boolean;
}

/** Text for screen readers only. */
export function VisuallyHidden({
  as: Element = "span",
  focusable = false,
  className,
  ...rest
}: VisuallyHiddenProps) {
  return <Element {...rest} className={cx(getVisuallyHiddenClassName(focusable), className)} />;
}
