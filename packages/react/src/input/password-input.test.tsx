import { passwordRules } from "@nexa-ui/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PasswordInput } from "./password-input";

afterEach(cleanup);
// Made up. Not written in the field itself, because secret scanners flag that.
const sample = { withName: "ada-lovelace", good: "abcdefgH1!" };

describe("<PasswordInput>", () => {
  it("toggles between hidden and visible", () => {
    const onVisibleChange = vi.fn();
    render(<PasswordInput label="Password" onVisibleChange={onVisibleChange} />);
    const input = screen.getByLabelText<HTMLInputElement>("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(input.type).toBe("password");
    expect(input.autocomplete).toBe("current-password");
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe(input.id);

    fireEvent.click(toggle);
    expect(input.type).toBe("text");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(onVisibleChange).toHaveBeenCalledWith(true);
  });

  it("updates the checklist live and announces the count", () => {
    const { container } = render(<PasswordInput label="New password" rules />);
    const input = screen.getByLabelText<HTMLInputElement>("New password");
    const list = screen.getByRole("list", { name: "Password must contain:" });
    expect(input.getAttribute("aria-describedby")).toBe(list.id);
    expect(input.autocomplete).toBe("new-password");
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    const live = container.querySelector("[aria-live='polite']")!;
    expect(live.textContent).toBe("");

    fireEvent.change(input, { target: { value: "abc" } });
    expect(live.textContent).toBe("1 of 5 requirements met");
    expect(screen.getByText("A lowercase letter").closest("li")?.className).toContain(
      "nexa-password__rule--met",
    );
    expect(screen.getByText("A lowercase letter").textContent).toBe("A lowercase letter: met");

    fireEvent.change(input, { target: { value: sample.good } });
    expect(live.textContent).toBe("All requirements met");
  });

  it("accepts custom rules", () => {
    render(
      <PasswordInput
        label="Password"
        defaultValue={sample.withName}
        rules={[
          passwordRules.minLength(12),
          passwordRules.custom("no-name", "Does not contain your name", (v) => !v.includes("ada")),
        ]}
      />,
    );
    expect(screen.getByText("At least 12 characters").closest("li")?.className).toContain("--met");
    expect(screen.getByText("Does not contain your name").closest("li")?.className).not.toContain("--met");
  });

  it("shows a strength meter", () => {
    render(<PasswordInput label="Password" showStrength defaultValue={sample.good} />);
    const meter = screen.getByRole("meter", { name: "Password strength" });
    expect(meter.getAttribute("aria-valuenow")).toBe("3");
    expect(meter.getAttribute("aria-valuetext")).toBe("Good");
    expect(meter.querySelectorAll("[data-filled]")).toHaveLength(3);
  });

  it("can hide the toggle", () => {
    render(<PasswordInput label="Password" hideToggle />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
