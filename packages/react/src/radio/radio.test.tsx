import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Radio, RadioGroup } from "./radio";

afterEach(cleanup);

function Plan(props: Partial<Parameters<typeof RadioGroup>[0]>) {
  return (
    <RadioGroup label="Plan" helperText="You can switch later" {...props}>
      <Radio value="free">Free</Radio>
      <Radio value="pro" description="For teams">
        Pro
      </Radio>
      <Radio value="enterprise" disabled>
        Enterprise
      </Radio>
    </RadioGroup>
  );
}

describe("<RadioGroup>", () => {
  it("renders a labelled radiogroup of native radios sharing a name", () => {
    render(<Plan name="plan" />);
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    expect(group.getAttribute("aria-describedby")).toBe(screen.getByText("You can switch later").id);
    const radios = screen.getAllByRole<HTMLInputElement>("radio");
    expect(radios.map((r) => r.name)).toEqual(["plan", "plan", "plan"]);
    expect(screen.getByRole("radio", { name: "Pro" }).getAttribute("aria-describedby")).toBe(
      screen.getByText("For teams").id,
    );
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Enterprise" }).disabled).toBe(true);
  });

  it("selects uncontrolled", () => {
    const onValueChange = vi.fn();
    render(<Plan defaultValue="free" onValueChange={onValueChange} />);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Free" }).checked).toBe(true);
    fireEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Pro" }).checked).toBe(true);
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect(screen.getByRole("radio", { name: "Pro" }).closest(".nexa-radio")?.className).toContain(
      "nexa-radio--checked",
    );
  });

  it("works controlled", () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <>
          <Plan value={value} onValueChange={setValue} />
          <output>{value ?? "none"}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(screen.getByText("none")).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Free" }));
    expect(screen.getByText("free")).toBeTruthy();
  });

  it("does not change when read-only", () => {
    const onValueChange = vi.fn();
    render(<Plan readOnly defaultValue="free" onValueChange={onValueChange} />);
    const pro = screen.getByRole<HTMLInputElement>("radio", { name: "Pro" });
    fireEvent.click(pro);
    expect(pro.checked).toBe(false);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radiogroup").getAttribute("aria-readonly")).toBe("true");

    const keyDown = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
    screen.getByRole("radio", { name: "Free" }).dispatchEvent(keyDown);
    expect(keyDown.defaultPrevented).toBe(true);
  });

  it("shows the error when invalid and marks the group", () => {
    render(<Plan invalid required errorText="Pick a plan" orientation="horizontal" />);
    const group = screen.getByRole("radiogroup");
    expect(group.getAttribute("aria-describedby")).toBe(screen.getByText("Pick a plan").id);
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-orientation")).toBe("horizontal");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Free" }).required).toBe(true);
  });
});
