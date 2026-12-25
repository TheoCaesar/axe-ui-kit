import {
  TRAIL_COLORS,
  TRAIL_ICON_PATHS,
  TRAIL_LABELS,
  cx,
  getFinanceBoxClassName,
  getSamePerson,
  getTransactionDate,
  type FinanceBoxOptions,
  type TrailEntry,
  type TrailLabels,
} from "@nexa-ui/core";
import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Alert } from "../alert/alert";
import { Avatar } from "../avatar/avatar";
import { Timeline, TimelineItem } from "../timeline/timeline";
import { PathIcon } from "../utils/icon";

export interface ApprovalTrailProps extends FinanceBoxOptions, HTMLAttributes<HTMLDivElement> {
  /** What happened, oldest first. "waiting" is somebody who still has to do something. */
  entries: readonly TrailEntry[];
  /** Warns with this when one person made and approved the same thing. */
  samePersonText?: (name: string) => ReactNode;
  /** Pictures or initials of the people. */
  showAvatars?: boolean;
  locale?: string;
  labels?: Partial<TrailLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Who made something, who checked it, and who still has to.
 *
 *   <ApprovalTrail entries={entries} samePersonText={(name) => `${name} approved their own payment.`} />
 */
export function ApprovalTrail({
  entries,
  samePersonText,
  showAvatars,
  locale,
  labels,
  variant,
  bordered,
  className,
  children,
  ...rest
}: ApprovalTrailProps) {
  const texts = { ...TRAIL_LABELS, ...labels };
  const same = samePersonText && getSamePerson(entries);
  return (
    <div {...rest} className={cx(getFinanceBoxClassName("trail", { variant, bordered }), className)}>
      {same && <Alert status="warning">{samePersonText(same)}</Alert>}
      <Timeline aria-label={texts.title}>
        {entries.map((one) => (
          <TimelineItem
            key={one.id}
            color={TRAIL_COLORS[one.action]}
            line={one.action === "waiting" ? "dashed" : undefined}
            icon={<PathIcon d={TRAIL_ICON_PATHS[one.action]} />}
            title={
              <span className="nexa-trail__who">
                {showAvatars && <Avatar size="xs" name={one.person} src={one.image} aria-hidden="true" />}
                <span>
                  <span className="nexa-trail__action">{texts[one.action]}</span> {one.person}
                </span>
              </span>
            }
            time={one.date && <span suppressHydrationWarning>{getTransactionDate(one.date, locale)}</span>}
            dateTime={one.date}
          >
            {(one.role || one.note) && (
              <>
                {one.role && <span className="nexa-trail__role">{one.role}</span>}
                {one.note && <q className="nexa-trail__note">{one.note}</q>}
              </>
            )}
          </TimelineItem>
        ))}
      </Timeline>
      {children}
    </div>
  );
}
