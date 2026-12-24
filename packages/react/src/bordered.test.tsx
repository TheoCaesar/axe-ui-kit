import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Accordion,
  Alert,
  Avatar,
  AvatarGroup,
  Badge,
  Calendar,
  Chip,
  ChipGroup,
  Collapsible,
  CookieNotice,
  Countdown,
  FeedbackPrompt,
  Image,
  Kbd,
  ScrollArea,
  SiteBanner,
  StatusIndicator,
  StickyBar,
  ThemeSwitch,
} from "./index";

afterEach(cleanup);

describe("bordered", () => {
  it.each([
    ["accordion", <Accordion key="a" bordered />],
    ["alert", <Alert key="a" bordered />],
    ["avatar", <Avatar key="a" bordered />],
    ["badge", <Badge key="a" bordered />],
    ["calendar", <Calendar key="a" bordered />],
    ["chip", <Chip key="a" bordered />],
    ["collapsible", <Collapsible key="a" bordered label="Details" />],
    ["cookie-notice", <CookieNotice key="a" bordered open />],
    ["countdown", <Countdown key="a" bordered to={0} />],
    ["feedback", <FeedbackPrompt key="a" bordered />],
    ["image", <Image key="a" bordered src="/a.png" alt="" />],
    ["kbd", <Kbd key="a" bordered />],
    ["scroll-area", <ScrollArea key="a" bordered />],
    ["site-banner", <SiteBanner key="a" bordered />],
    ["status", <StatusIndicator key="a" bordered />],
    ["sticky-bar", <StickyBar key="a" bordered />],
    ["theme-switch", <ThemeSwitch key="a" bordered />],
  ])("works on %s and stays out of the HTML", (name, element) => {
    const { container } = render(element);
    expect(container.querySelector(`.nexa-${name}--bordered`)).not.toBeNull();
    expect(container.querySelector("[bordered]")).toBeNull();
  });

  it("goes from a group to what is in it, which can switch it off", () => {
    const { container } = render(
      <>
        <ChipGroup bordered aria-label="Tags">
          <Chip>a</Chip>
          <Chip bordered={false}>b</Chip>
        </ChipGroup>
        <AvatarGroup bordered max={2}>
          <Avatar name="Ada Lovelace" />
          <Avatar name="Alan Turing" />
          <Avatar name="Grace Hopper" />
        </AvatarGroup>
      </>,
    );
    expect(container.querySelectorAll(".nexa-chip--bordered")).toHaveLength(1);
    expect(container.querySelectorAll(".nexa-avatar--bordered")).toHaveLength(2);
  });
});
