import {
  cx,
  getTimelineClassName,
  getTimelineItemClassName,
  resolveTimelineOptions,
  type TimelineItemOptions,
  type TimelineOptions,
} from "@nexa-ui/core";
import { createContext, useContext, type HTMLAttributes, type ReactNode, type Ref } from "react";

const TimelineContext = createContext<{ opposite: boolean }>({ opposite: false });

export interface TimelineProps extends TimelineOptions, HTMLAttributes<HTMLOListElement> {
  ref?: Ref<HTMLOListElement>;
}

/**
 * Events in the order they happened.
 *
 *   <Timeline>
 *     <TimelineItem time="09:12" title="Ordered" />
 *     <TimelineItem time="14:30" title="On its way" loading>Arrives tomorrow.</TimelineItem>
 *   </Timeline>
 */
export function Timeline({
  orientation,
  align,
  variant,
  size,
  timePosition,
  className,
  ...rest
}: TimelineProps) {
  const options: TimelineOptions = { orientation, align, variant, size, timePosition };
  const opposite = resolveTimelineOptions(options).timePosition === "opposite";
  return (
    <TimelineContext value={{ opposite }}>
      <ol role="list" {...rest} className={cx(getTimelineClassName(options), className)} />
    </TimelineContext>
  );
}

export interface TimelineItemProps
  extends TimelineItemOptions, Omit<HTMLAttributes<HTMLLIElement>, "title" | "color"> {
  title?: ReactNode;
  /** When it happened, as people read it: "Yesterday". */
  time?: ReactNode;
  /** The same time for computers, such as "2026-12-23T09:12". */
  dateTime?: string;
  /** An icon in the dot. */
  icon?: ReactNode;
  /** More about it, below the title. */
  children?: ReactNode;
  ref?: Ref<HTMLLIElement>;
}

/** One event. */
export function TimelineItem({
  color,
  line,
  loading,
  title,
  time,
  dateTime,
  icon,
  className,
  children,
  ...rest
}: TimelineItemProps) {
  const { opposite } = useContext(TimelineContext);
  // <time> is only for a time that computers can read.
  const Time = dateTime ? "time" : "span";
  const when = time != null && (
    <Time className="nexa-timeline__time" {...(dateTime && { dateTime })}>
      {time}
    </Time>
  );
  return (
    <li {...rest} className={cx(getTimelineItemClassName({ color, line, loading }, icon != null), className)}>
      {opposite && <div className="nexa-timeline__opposite">{when}</div>}
      <div className="nexa-timeline__rail" aria-hidden="true">
        <span className="nexa-timeline__dot">
          {loading ? <span className="nexa-timeline__spinner" /> : icon}
        </span>
        <span className="nexa-timeline__line" />
      </div>
      <div className="nexa-timeline__content">
        {!opposite && when}
        {title != null && <div className="nexa-timeline__title">{title}</div>}
        {children != null && <div className="nexa-timeline__body">{children}</div>}
      </div>
    </li>
  );
}
