import {
  LINK_EXTERNAL_ICON_PATH,
  LINK_EXTERNAL_LABEL,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getButtonClassName,
  getGroupedButtonOptions,
  getLinkAttributes,
  getLinkClassName,
  type ButtonOptions,
  type LinkOptions,
} from "@nexa-ui/core";
import { use, type AnchorHTMLAttributes, type ReactElement, type Ref } from "react";
import { ButtonGroupContext } from "../button-group/context";
import { Slot } from "../utils/slot";

type AnchorProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "color">;

/** Leaves out what is `undefined`, so an element of your own keeps its `href`. */
function definedOnly(attributes: object): Record<string, unknown> {
  return Object.fromEntries(Object.entries(attributes).filter(([, value]) => value !== undefined));
}

export interface LinkProps extends AnchorProps, LinkOptions {
  /** Said by screen readers after a link that opens a new tab. */
  externalLabel?: string;
  /** Puts everything on your own link, such as the one of a router: `<Link asChild><RouterLink to="/" /></Link>`. */
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

/** Text that goes to another page. */
export function Link({
  color,
  underline,
  external,
  disabled,
  externalLabel = LINK_EXTERNAL_LABEL,
  asChild = false,
  href,
  target,
  rel,
  className,
  children,
  ref,
  ...rest
}: LinkProps) {
  const attributes = getLinkAttributes({ href, target, rel }, { external, disabled });
  const classes = cx(getLinkClassName({ color, underline, disabled }), className);
  if (asChild) {
    return (
      <Slot {...rest} {...definedOnly(attributes)} className={classes} ref={ref as Ref<HTMLElement>}>
        {children as ReactElement}
      </Slot>
    );
  }
  return (
    <a {...rest} {...attributes} ref={ref} className={classes}>
      {children}
      {external && (
        <>
          {" "}
          <span className={VISUALLY_HIDDEN_CLASS}>{externalLabel}</span>
          <svg
            className="nexa-link__external"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={LINK_EXTERNAL_ICON_PATH} />
          </svg>
        </>
      )}
    </a>
  );
}

export interface LinkButtonProps extends AnchorProps, Omit<ButtonOptions, "type" | "loading"> {
  /** Opens a new tab. */
  external?: boolean;
  /** Puts everything on your own link, such as the one of a router. */
  asChild?: boolean;
  ref?: Ref<HTMLAnchorElement>;
}

/** A link that looks like a Button. It goes to a page; a Button does something. */
export function LinkButton({
  variant,
  color,
  size,
  iconOnly,
  fullWidth,
  disabled,
  external,
  asChild = false,
  href,
  target,
  rel,
  className,
  children,
  ref,
  ...rest
}: LinkButtonProps) {
  const options = getGroupedButtonOptions(
    { variant, color, size, iconOnly, fullWidth, disabled },
    use(ButtonGroupContext),
  );
  const attributes = getLinkAttributes({ href, target, rel }, { external, disabled: options.disabled });
  const classes = cx(getButtonClassName(options), className);
  if (asChild) {
    return (
      <Slot {...rest} {...definedOnly(attributes)} className={classes} ref={ref as Ref<HTMLElement>}>
        {children as ReactElement}
      </Slot>
    );
  }
  return (
    <a {...rest} {...attributes} ref={ref} className={classes}>
      {children}
    </a>
  );
}
