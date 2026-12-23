import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Navbar, NavbarActions, NavbarBrand, NavbarLink, NavbarNav, type NavbarProps } from "./navbar";

afterEach(cleanup);

function Bar(props: NavbarProps) {
  return (
    <Navbar {...props}>
      <NavbarBrand href="/">Acme</NavbarBrand>
      <NavbarNav aria-label="Main">
        <NavbarLink href="#a" active>
          Home
        </NavbarLink>
        <NavbarLink asChild>
          <button type="button">Router</button>
        </NavbarLink>
        <NavbarLink href="/off" disabled>
          Off
        </NavbarLink>
      </NavbarNav>
      <NavbarActions>
        <button type="button">Sign in</button>
      </NavbarActions>
    </Navbar>
  );
}

describe("<Navbar>", () => {
  it("has a banner, a navigation and a current page", () => {
    render(<Bar skipTo="#main" />);
    expect(screen.getByRole("banner").firstElementChild?.textContent).toBe("Skip to content");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Off" }).hasAttribute("href")).toBe(false);
    expect(screen.getByRole("button", { name: "Router" }).className).toBe("nexa-navbar__link");
  });

  it("opens its menu; Escape and following a link close it", () => {
    const onOpenChange = vi.fn();
    render(<Bar onOpenChange={onOpenChange} />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("banner").className).toContain("nexa-navbar--open");

    const home = screen.getByRole("link", { name: "Home" });
    act(() => home.focus());
    fireEvent.keyDown(home, { key: "Escape" });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(toggle);

    fireEvent.click(toggle);
    fireEvent.click(home);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("hides on the way down and comes back on the way up", () => {
    const { container } = render(
      <div style={{ overflowY: "auto" }}>
        <Bar position="sticky" hideOnScroll />
      </div>,
    );
    const box = container.firstElementChild as HTMLElement;
    const bar = screen.getByRole("banner");
    const scrollTo = (top: number) => {
      box.scrollTop = top;
      fireEvent.scroll(box);
    };
    scrollTo(300);
    expect(bar.hasAttribute("data-hidden")).toBe(true);
    expect(bar.hasAttribute("data-scrolled")).toBe(true);
    scrollTo(200);
    expect(bar.hasAttribute("data-hidden")).toBe(false);
    scrollTo(300);
    act(() => screen.getByRole("link", { name: "Home" }).focus());
    expect(bar.hasAttribute("data-hidden")).toBe(false);
  });
});
