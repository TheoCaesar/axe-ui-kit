import {
  CARD_LINK_CLASS,
  cx,
  getCardClassName,
  getCardFooterClassName,
  type CardFooterAlign,
  type CardOptions,
  type CardTitleLevel,
} from "@nexa-ui/core";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactElement,
  ReactNode,
  Ref,
} from "react";
import { Slot } from "../utils/slot";

export interface CardProps extends CardOptions, HTMLAttributes<HTMLDivElement> {
  /** Uses your own element for the card, such as an `<article>` or `<li>`. */
  asChild?: boolean;
  ref?: Ref<HTMLDivElement>;
}

/**
 * A box that groups what belongs together.
 *
 *   <Card>
 *     <CardMedia ratio="16 / 9"><img src="…" alt="" /></CardMedia>
 *     <CardHeader action={<Button size="sm">Edit</Button>}>
 *       <CardTitle>Lisbon</CardTitle>
 *       <CardDescription>3 nights</CardDescription>
 *     </CardHeader>
 *     <CardBody>…</CardBody>
 *     <CardFooter align="end"><Button>Book</Button></CardFooter>
 *   </Card>
 *
 * To make all of it clickable, put a <CardLink> in the title.
 */
export function Card({
  variant,
  size,
  orientation,
  divided,
  selected,
  asChild,
  className,
  ref,
  ...rest
}: CardProps) {
  const props = {
    ...rest,
    className: cx(getCardClassName({ variant, size, orientation, divided, selected }), className),
  };
  if (asChild) {
    return (
      <Slot {...props} ref={ref as Ref<HTMLElement>}>
        {rest.children as ReactElement}
      </Slot>
    );
  }
  return <div {...props} ref={ref} />;
}

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** Width by height, such as "16 / 9". The picture is cut to fit. */
  ratio?: string | number;
  ref?: Ref<HTMLDivElement>;
}

/** A picture or video up to the edges of the card: above the text, below it, or next to it in a horizontal card. */
export function CardMedia({ ratio, style, className, ...rest }: CardMediaProps) {
  return (
    <div {...rest} style={{ aspectRatio: ratio, ...style }} className={cx("nexa-card__media", className)} />
  );
}

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Before the title: an avatar or icon. */
  start?: ReactNode;
  /** At the end: a button or a menu. */
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** The top of a card, with the CardTitle and CardDescription in it. */
export function CardHeader({ start, action, className, children, ...rest }: CardHeaderProps) {
  return (
    <div {...rest} className={cx("nexa-card__header", className)}>
      {start != null && <div className="nexa-card__start">{start}</div>}
      <div className="nexa-card__heading">{children}</div>
      {action != null && <div className="nexa-card__action">{action}</div>}
    </div>
  );
}

export interface CardTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Level of the heading; pick the one that fits the page's outline. */
  level?: CardTitleLevel;
  ref?: Ref<HTMLHeadingElement>;
}

/** The name of the card, as a real heading. */
export function CardTitle({ level = 3, className, ...rest }: CardTitleProps) {
  const Heading = `h${level}` as const;
  return <Heading {...rest} className={cx("nexa-card__title", className)} />;
}

/** A line below the title. */
export function CardDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p {...rest} className={cx("nexa-card__description", className)} />;
}

/** The content. Takes the free height, so footers of cards in a row line up. */
export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div {...rest} className={cx("nexa-card__body", className)} />;
}

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Which side the buttons are on, or "between" to spread them. */
  align?: CardFooterAlign;
  ref?: Ref<HTMLDivElement>;
}

/** The bottom of a card, for buttons. */
export function CardFooter({ align, className, ...rest }: CardFooterProps) {
  return <div {...rest} className={cx(getCardFooterClassName(align), className)} />;
}

export interface CardLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLElement> & ButtonHTMLAttributes<HTMLElement>,
  "type"
> {
  /** Where it goes. Without it, this is a button. */
  href?: string;
  /** Uses your own element, such as the Link of your router. */
  asChild?: boolean;
  ref?: Ref<HTMLElement>;
}

/**
 * Makes the whole card clickable. Its text stays the name of the link, and other buttons in the card keep working.
 *
 *   <CardTitle><CardLink href="/lisbon">Lisbon</CardLink></CardTitle>
 *   <CardTitle><CardLink aria-pressed={chosen} onClick={choose}>Basic plan</CardLink></CardTitle>
 *   <CardTitle><CardLink asChild><Link to="/lisbon">Lisbon</Link></CardLink></CardTitle>
 */
export function CardLink({ asChild, className, ref, ...rest }: CardLinkProps) {
  const props = { ...rest, className: cx(CARD_LINK_CLASS, className) };
  if (asChild) {
    return (
      <Slot {...props} ref={ref}>
        {rest.children as ReactElement}
      </Slot>
    );
  }
  return rest.href != null ? (
    <a {...props} ref={ref as Ref<HTMLAnchorElement>} />
  ) : (
    <button {...props} type="button" ref={ref as Ref<HTMLButtonElement>} />
  );
}
