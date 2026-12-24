import { describe, expect, it } from "vitest";
import { getAccordionClassName } from "./accordion/accordion";
import { getAlertClassName } from "./alert/alert";
import { getAvatarClassName } from "./avatar/avatar";
import { getBadgeClassName } from "./badge/badge";
import { getCalendarClassName } from "./calendar/calendar";
import { getChipClassName } from "./chip/chip";
import { getCollapsibleClassName } from "./collapsible/collapsible";
import { getCookieNoticeClassName } from "./cookie-notice/cookie-notice";
import { getCountdownClassName } from "./countdown/countdown";
import { getFeedbackClassName } from "./feedback-prompt/feedback-prompt";
import { getImageClassName } from "./image/image";
import { getKbdClassName } from "./kbd/kbd";
import { getScrollAreaClassName } from "./scroll-area/scroll-area";
import { getSiteBannerClassName } from "./site-banner/site-banner";
import { getStatusIndicatorClassName } from "./status-indicator/status-indicator";
import { getStickyBarClassName } from "./sticky-bar/sticky-bar";
import { getThemeSwitchClassName } from "./theme-switch/theme-switch";

describe("bordered", () => {
  it.each([
    ["accordion", getAccordionClassName],
    ["alert", getAlertClassName],
    ["avatar", getAvatarClassName],
    ["badge", getBadgeClassName],
    ["calendar", getCalendarClassName],
    ["chip", getChipClassName],
    ["collapsible", getCollapsibleClassName],
    ["cookie-notice", getCookieNoticeClassName],
    ["countdown", getCountdownClassName],
    ["feedback", getFeedbackClassName],
    ["image", getImageClassName],
    ["kbd", getKbdClassName],
    ["scroll-area", getScrollAreaClassName],
    ["site-banner", getSiteBannerClassName],
    ["status", getStatusIndicatorClassName],
    ["sticky-bar", getStickyBarClassName],
    ["theme-switch", getThemeSwitchClassName],
  ])("adds a class to %s, only when asked", (name, getClassName) => {
    expect(getClassName()).not.toContain("bordered");
    expect(getClassName({ bordered: true }).split(" ")).toContain(`nexa-${name}--bordered`);
  });
});
