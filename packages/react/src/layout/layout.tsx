import {
  cx,
  getContainerClassName,
  getGridClassName,
  getGridColumns,
  getHeadingClassName,
  getHighlightParts,
  getStackClassName,
  getTextClassName,
  toAspectRatio,
  toHeadingLevel,
  type ContainerOptions,
  type GridOptions,
  type HeadingLevel,
  type HeadingOptions,
  type StackOptions,
  type TextOptions,
} from "@nexa-ui/core";
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode, Ref } from "react";

interface BoxProps extends Omit<HTMLAttributes<HTMLElement>, "color"> {
  /** The element it is, such as "section" or "ul". Default: "div". */
  as?: ElementType;
  ref?: Ref<HTMLElement>;
}

export interface StackProps extends StackOptions, BoxProps {}
/**
 * Things below each other, with the same space in between.
 *
 *   <Stack gap="lg"><Heading>…</Heading><Text>…</Text></Stack>
 */
export function Stack({
  as: Tag = "div",
  direction,
  gap,
  align,
  justify,
  wrap,
  grow,
  divided,
  stackBelow,
  className,
  ...rest
}: StackProps) {
  const options: StackOptions = { direction, gap, align, justify, wrap, grow, divided, stackBelow };
  return <Tag {...rest} className={cx(getStackClassName(options), className)} />;
}

/** Things next to each other. The same as `<Stack direction="row" align="center">`. */
export function Row({ direction = "row", align = "center", ...rest }: StackProps) {
  return <Stack {...rest} direction={direction} align={align} />;
}

export interface GridProps extends GridOptions, BoxProps {}
/**
 * Columns of the same width. Without `columns`: as many as fit.
 *
 *   <Grid minWidth="16rem">…</Grid>
 */
export function Grid({
  as: Tag = "div",
  columns,
  minWidth,
  gap,
  align,
  className,
  style,
  ...rest
}: GridProps) {
  return (
    <Tag
      {...rest}
      className={cx(getGridClassName({ gap, align }), className)}
      style={{ "--nexa-grid-columns": getGridColumns({ columns, minWidth }), ...style } as CSSProperties}
    />
  );
}

export interface GridItemProps extends BoxProps {
  /** How many columns it is wide, or "full" for all of them. */
  span?: number | "full";
  rows?: number;
}
/** A part of a Grid that is wider or higher than one place. */
export function GridItem({ as: Tag = "div", span, rows, style, ...rest }: GridItemProps) {
  return (
    <Tag
      {...rest}
      style={{
        gridColumn: span === "full" ? "1 / -1" : span ? `span ${span}` : undefined,
        gridRow: rows ? `span ${rows}` : undefined,
        ...style,
      }}
    />
  );
}

export interface ContainerProps extends ContainerOptions, BoxProps {}
/** Keeps a page in the middle, and from getting too wide. */
export function Container({ as: Tag = "div", size, padded, className, ...rest }: ContainerProps) {
  return <Tag {...rest} className={cx(getContainerClassName({ size, padded }), className)} />;
}

export interface AspectRatioProps extends BoxProps {
  /** Width divided by height: `16 / 9` or "4/3". */
  ratio?: number | string;
}
/** A box that keeps its shape, for a video, map or picture. */
export function AspectRatio({ as: Tag = "div", ratio, className, style, ...rest }: AspectRatioProps) {
  return (
    <Tag
      {...rest}
      className={cx("nexa-aspect-ratio", className)}
      style={{ "--nexa-aspect-ratio": toAspectRatio(ratio), ...style } as CSSProperties}
    />
  );
}

export interface TextProps extends TextOptions, BoxProps {}
/** A piece of text in a size and colour of the theme. Default: a `<p>`. */
export function Text({
  as: Tag = "p",
  size,
  color,
  weight,
  align,
  lines,
  balance,
  tabular,
  italic,
  mono,
  className,
  style,
  ...rest
}: TextProps) {
  const options: TextOptions = { size, color, weight, align, lines, balance, tabular, italic, mono };
  return (
    <Tag
      {...rest}
      className={cx(getTextClassName(options), className)}
      style={lines && lines > 1 ? ({ "--nexa-text-lines": lines, ...style } as CSSProperties) : style}
    />
  );
}

export interface HeadingProps extends HeadingOptions, BoxProps {
  /** 1 to 6. For the order of the page; `size` is for how big it looks. */
  level?: HeadingLevel;
}
/** `<Heading level={2} size="lg">` */
export function Heading({
  level = 2,
  as,
  size,
  color,
  weight,
  align,
  lines,
  balance,
  className,
  style,
  ...rest
}: HeadingProps) {
  const number = toHeadingLevel(level, 2);
  const Tag: ElementType = as ?? `h${number}`;
  return (
    <Tag
      {...rest}
      className={cx(getHeadingClassName({ size, color, weight, align, lines, balance }, number), className)}
      style={lines && lines > 1 ? ({ "--nexa-text-lines": lines, ...style } as CSSProperties) : style}
    />
  );
}

export interface HighlightProps {
  children: string;
  /** The word, or words, to mark. */
  query?: string | readonly string[];
}
/** Marks the words that were searched for: `<Highlight query="react">React hooks</Highlight>`. */
export function Highlight({ children, query }: HighlightProps): ReactNode {
  return getHighlightParts(children, query).map((part, i) =>
    part.match ? (
      <mark key={i} className="nexa-highlight">
        {part.text}
      </mark>
    ) : (
      part.text
    ),
  );
}
