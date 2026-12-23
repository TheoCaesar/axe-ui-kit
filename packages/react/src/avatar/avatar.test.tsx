import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar, AvatarGroup } from "./avatar";

afterEach(cleanup);

describe("<Avatar>", () => {
  it("shows initials and is one image named after the person", () => {
    render(<Avatar name="Ada Lovelace" color="info" />);
    const avatar = screen.getByRole("img", { name: "Ada Lovelace" });
    expect(avatar.textContent).toBe("AL");
    expect(avatar.className).toBe("nexa-avatar nexa-avatar--md nexa-avatar--circle nexa-avatar--info");
  });

  it("shows the image once it loads, and falls back when it fails", () => {
    const { container, rerender } = render(<Avatar name="Ada Lovelace" src="/ada.jpg" />);
    const img = container.querySelector("img");
    expect(img?.hidden).toBe(true);
    expect(img?.getAttribute("alt")).toBe("");
    expect(screen.getByText("AL")).toBeTruthy();

    if (img) fireEvent.load(img);
    expect(container.querySelector("img")?.hidden).toBe(false);
    expect(screen.queryByText("AL")).toBeNull();

    rerender(<Avatar name="Ada Lovelace" src="/broken.jpg" />);
    const broken = container.querySelector("img");
    if (broken) fireEvent.error(broken);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("AL")).toBeTruthy();
  });

  it("falls back to an icon, or custom content, and can be decorative", () => {
    const { container, rerender } = render(<Avatar />);
    expect(container.querySelector(".nexa-avatar__icon")).not.toBeNull();
    expect(container.querySelector(".nexa-avatar")?.getAttribute("aria-hidden")).toBe("true");

    rerender(
      <Avatar name="Design team">
        <span data-testid="custom">★</span>
      </Avatar>,
    );
    expect(screen.getByTestId("custom")).toBeTruthy();
  });

  it("adds the presence status to the name", () => {
    const { container } = render(<Avatar name="Ada" status="busy" statusLabel="do not disturb" />);
    expect(screen.getByRole("img", { name: "Ada, do not disturb" })).toBeTruthy();
    expect(container.querySelector(".nexa-avatar__status--busy")).not.toBeNull();
  });
});

describe("<AvatarGroup>", () => {
  it("shows max - 1 avatars and a +N surplus, passing size down", () => {
    render(
      <AvatarGroup max={3} size="sm" aria-label="Team">
        <Avatar name="Ada Lovelace" />
        <Avatar name="Alan Turing" />
        <Avatar name="Grace Hopper" />
        <Avatar name="Linus Torvalds" />
      </AvatarGroup>,
    );
    expect(screen.getByRole("group", { name: "Team" })).toBeTruthy();
    expect(screen.getByRole("img", { name: "Ada Lovelace" }).className).toContain("nexa-avatar--sm");
    expect(screen.queryByRole("img", { name: "Grace Hopper" })).toBeNull();
    const surplus = screen.getByRole("img", { name: "2 more" });
    expect(surplus.textContent).toBe("+2");
  });
});
