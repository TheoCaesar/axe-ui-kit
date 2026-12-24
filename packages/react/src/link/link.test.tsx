import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ButtonGroup } from "../button-group/button-group";
import { Link, LinkButton } from "./link";

afterEach(cleanup);

describe("<Link>", () => {
  it("is a normal link", () => {
    render(<Link href="/prices">Prices</Link>);
    const link = screen.getByRole("link", { name: "Prices" });
    expect(link.className).toBe("nexa-link nexa-link--primary nexa-link--underline-always");
    expect(link.getAttribute("href")).toBe("/prices");
  });

  it("tells that it opens a new tab", () => {
    render(
      <Link href="https://example.com" external>
        Docs
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Docs (opens in a new tab)" });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("goes nowhere when it is off", () => {
    render(
      <Link href="/x" disabled>
        Off
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Off" });
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("aria-disabled")).toBe("true");
  });

  it("puts itself on the link of a router", () => {
    render(
      <Link asChild color="neutral">
        <a href="/router" data-router="">
          Home
        </a>
      </Link>,
    );
    const link = screen.getByRole("link", { name: "Home" });
    expect(link.getAttribute("href")).toBe("/router");
    expect(link.hasAttribute("data-router")).toBe(true);
    expect(link.className).toContain("nexa-link--neutral");
  });
});

describe("<LinkButton>", () => {
  it("looks like a button and is a link", () => {
    render(
      <LinkButton href="/start" size="lg">
        Start
      </LinkButton>,
    );
    const link = screen.getByRole("link", { name: "Start" });
    expect(link.className).toBe("nexa-button nexa-button--primary nexa-button--lg");
    expect(link.hasAttribute("type")).toBe(false);
  });

  it("follows its group, and can be off", () => {
    render(
      <ButtonGroup size="sm" aria-label="Pages">
        <LinkButton href="/a" disabled asChild>
          <a href="/b">A</a>
        </LinkButton>
      </ButtonGroup>,
    );
    const link = screen.getByRole("link", { name: "A" });
    expect(link.className).toContain("nexa-button--sm");
    expect(link.getAttribute("aria-disabled")).toBe("true");
  });
});
