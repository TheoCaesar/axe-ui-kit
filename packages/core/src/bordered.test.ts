import { describe, expect, it } from "vitest";
import { getAccordionClassName } from "./accordion/accordion";
import { getAlertClassName } from "./alert/alert";
import { getAvatarClassName } from "./avatar/avatar";
import { getBadgeClassName } from "./badge/badge";
import { getCalendarClassName } from "./calendar/calendar";
import { getChipClassName } from "./chip/chip";

describe("bordered", () => {
  it.each([
    ["accordion", getAccordionClassName],
    ["alert", getAlertClassName],
    ["avatar", getAvatarClassName],
    ["badge", getBadgeClassName],
    ["calendar", getCalendarClassName],
    ["chip", getChipClassName],
  ])("adds a class to %s, only when asked", (name, getClassName) => {
    expect(getClassName()).not.toContain("bordered");
    expect(getClassName({ bordered: true }).split(" ")).toContain(`nexa-${name}--bordered`);
  });
});
