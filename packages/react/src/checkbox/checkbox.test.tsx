import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox } from "./checkbox";

afterEach(cleanup);

describe("<Checkbox>", () => {
  it("renders a labelled native checkbox", () => {
    render(<Checkbox helperText="You can change this later">Accept terms</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Accept terms" });
    expect(box.checked).toBe(false);
    expect(box.getAttribute("aria-describedby")).toBe(screen.getByText("You can change this later").id);
    expect(box.closest(".nexa-checkbox")?.getAttribute("data-state")).toBe("unchecked");
  });

  it("toggles uncontrolled", () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox onCheckedChange={onCheckedChange}>Subscribe</Checkbox>);
    const box = screen.getByRole<HTMLInputElement>("checkbox");
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(box.closest(".nexa-checkbox")?.classList.contains("nexa-checkbox--checked")).toBe(true);
  });

  it("supports the indeterminate state and turns it into checked on click", () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox defaultChecked="indeterminate" onCheckedChange={onCheckedChange}>
        Select all
      </Checkbox>,
    );
    const box = screen.getByRole<HTMLInputElement>("checkbox");
    expect(box.indeterminate).toBe(true);
    expect(box.getAttribute("aria-checked")).toBe("mixed");
    fireEvent.click(box);
    expect(box.indeterminate).toBe(false);
    expect(box.checked).toBe(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("works controlled", () => {
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <Checkbox checked={checked} onCheckedChange={setChecked}>
          {checked ? "On" : "Off"}
        </Checkbox>
      );
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Off" }));
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "On" }).checked).toBe(true);
  });

  it("does not change when read-only", () => {
    const onCheckedChange = vi.fn();
    render(
      <Checkbox readOnly defaultChecked onCheckedChange={onCheckedChange}>
        Locked
      </Checkbox>,
    );
    const box = screen.getByRole<HTMLInputElement>("checkbox");
    fireEvent.click(box);
    expect(box.checked).toBe(true);
    expect(onCheckedChange).not.toHaveBeenCalled();
    expect(box.getAttribute("aria-readonly")).toBe("true");
  });

  it("shows the error text when invalid and passes native props", () => {
    render(
      <Checkbox invalid required errorText="You must accept" name="terms" value="yes">
        Terms
      </Checkbox>,
    );
    const box = screen.getByRole<HTMLInputElement>("checkbox");
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.getAttribute("aria-describedby")).toBe(screen.getByText("You must accept").id);
    expect(box.required).toBe(true);
    expect(box.name).toBe("terms");
    expect(box.value).toBe("yes");
  });
});
