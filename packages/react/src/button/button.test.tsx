import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./button";

afterEach(cleanup);

describe("<Button>", () => {
  it("renders core classes and attributes", () => {
    render(
      <Button variant="secondary" size="sm">
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.className).toBe("nexa-button nexa-button--secondary nexa-button--sm");
    expect(button.getAttribute("type")).toBe("button");
  });

  it("has colours and a square shape for an icon", () => {
    render(
      <Button variant="ghost" color="danger" iconOnly aria-label="Delete">
        <svg />
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button.classList.contains("nexa-button--color-danger")).toBe(true);
    expect(button.classList.contains("nexa-button--icon-only")).toBe(true);
    expect(button.hasAttribute("color")).toBe(false);
  });

  it("merges a custom className", () => {
    render(<Button className="extra">Go</Button>);
    expect(screen.getByRole("button").classList.contains("extra")).toBe(true);
  });

  it("calls onClick", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("ignores clicks while loading", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Go
      </Button>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-busy")).toBe("true");
  });
});
