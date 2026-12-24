import {
  BACK_ICON_PATH,
  BACK_LABEL,
  CLOSE_ICON_PATH,
  CLOSE_LABEL,
  MORE_ICON_PATHS,
  MORE_LABEL,
  cx,
  goBack,
  type FloatingPlacement,
  type MoreButtonOrientation,
} from "@nexa-ui/core";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button";
import { LinkButton, type LinkButtonProps } from "../link/link";
import { Menu, MenuContent, MenuTrigger } from "../menu/menu";
import { PathIcon } from "../utils/icon";

export interface BackButtonProps extends ButtonProps {
  /** Where "back" is. Then it is a real link. Without it, the browser goes one page back. */
  href?: string;
  /** Without `href`: where to go for somebody who has no page to go back to. */
  fallbackHref?: string;
  /** Only the arrow; the text is still read by screen readers. */
  iconOnly?: boolean;
}

/** An arrow and "Back". */
export function BackButton({
  href,
  fallbackHref,
  variant = "secondary",
  iconOnly = false,
  children = BACK_LABEL,
  className,
  type,
  loading,
  onClick,
  ...rest
}: BackButtonProps) {
  const label = iconOnly && typeof children === "string" ? { "aria-label": children } : {};
  const shared = { variant, iconOnly, className: cx("nexa-back-button", className) };
  const content = (
    <>
      <PathIcon d={BACK_ICON_PATH} />
      {!iconOnly && children}
    </>
  );
  if (href !== undefined) {
    const link = { ...rest, onClick } as unknown as LinkButtonProps;
    return (
      <LinkButton {...label} {...link} {...shared} href={href}>
        {content}
      </LinkButton>
    );
  }
  return (
    <Button
      {...label}
      {...rest}
      {...shared}
      type={type}
      loading={loading}
      onClick={(event) => {
        onClick?.(event);
        // With `preventDefault()` you go back in your own way.
        if (!event.defaultPrevented) goBack(window, fallbackHref);
      }}
    >
      {content}
    </Button>
  );
}

export interface CloseButtonProps extends Omit<ButtonProps, "iconOnly" | "children"> {
  /** What it closes, for screen readers. */
  label?: string;
}

/** A button with a cross. */
export function CloseButton({
  label = CLOSE_LABEL,
  variant = "secondary",
  className,
  ...rest
}: CloseButtonProps) {
  return (
    <Button
      aria-label={label}
      {...rest}
      variant={variant}
      iconOnly
      className={cx("nexa-close-button", className)}
    >
      <PathIcon d={CLOSE_ICON_PATH} />
    </Button>
  );
}

export interface MoreButtonProps extends Omit<ButtonProps, "iconOnly" | "children"> {
  /** Which way the three dots go. */
  orientation?: MoreButtonOrientation;
  /** For screen readers. Say of what: "Actions for Anna". */
  label?: string;
  /** Where the menu opens. */
  placement?: FloatingPlacement;
  /** What is in the menu: MenuItem, MenuSeparator and so on. */
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Three dots that open a Menu. */
export function MoreButton({
  orientation = "horizontal",
  label = MORE_LABEL,
  placement = "bottom-end",
  variant = "secondary",
  open,
  onOpenChange,
  className,
  children,
  ...rest
}: MoreButtonProps) {
  return (
    <Menu open={open} onOpenChange={onOpenChange}>
      <MenuTrigger
        aria-label={label}
        {...rest}
        variant={variant}
        iconOnly
        className={cx("nexa-more-button", className)}
      >
        <PathIcon d={MORE_ICON_PATHS[orientation]} />
      </MenuTrigger>
      <MenuContent placement={placement}>{children}</MenuContent>
    </Menu>
  );
}
