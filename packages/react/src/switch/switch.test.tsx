import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Switch } from "./switch";

afterEach(cleanup);

describe("<Switch>", () => {
  it("renders a labelled switch", () => {
    render(<Switch helperText="Uses more battery">Wi-Fi</Switch>);
    const sw = screen.getByRole<HTMLInputElement>("switch", { name: "Wi-Fi" });
    expect(sw.checked).toBe(false);
    expect(sw.getAttribute("aria-checked")).toBe("false");
    expect(sw.getAttribute("aria-describedby")).toBe(screen.getByText("Uses more battery").id);
  });

  it("toggles uncontrolled by click and by Enter", () => {
    const onCheckedChange = vi.fn();
    render(<Switch onCheckedChange={onCheckedChange}>Bluetooth</Switch>);
    const sw = screen.getByRole<HTMLInputElement>("switch");
    fireEvent.click(sw);
    expect(sw.checked).toBe(true);
    expect(sw.closest(".nexa-switch")?.getAttribute("data-state")).toBe("checked");
    expect(onCheckedChange).toHaveBeenLastCalledWith(true);

    fireEvent.keyDown(sw, { key: "Enter" });
    expect(sw.checked).toBe(false);
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });

  it("works controlled", () => {
    function Controlled() {
      const [on, setOn] = useState(false);
      return (
        <Switch checked={on} onCheckedChange={setOn}>
          {on ? "On" : "Off"}
        </Switch>
      );
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole("switch", { name: "Off" }));
    expect(screen.getByRole<HTMLInputElement>("switch", { name: "On" }).checked).toBe(true);
  });

  it("does not change when read-only or loading", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch readOnly defaultChecked onCheckedChange={onCheckedChange}>
        Locked
      </Switch>,
    );
    const sw = screen.getByRole<HTMLInputElement>("switch");
    fireEvent.click(sw);
    fireEvent.keyDown(sw, { key: "Enter" });
    expect(sw.checked).toBe(true);
    expect(sw.getAttribute("aria-readonly")).toBe("true");

    rerender(
      <Switch loading defaultChecked onCheckedChange={onCheckedChange}>
        Locked
      </Switch>,
    );
    fireEvent.click(sw);
    expect(sw.getAttribute("aria-busy")).toBe("true");
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  it("shows the error text when invalid and passes native props", () => {
    render(
      <Switch invalid required errorText="Required" name="tos" value="yes" color="success" size="lg">
        Terms
      </Switch>,
    );
    const sw = screen.getByRole<HTMLInputElement>("switch");
    expect(sw.getAttribute("aria-invalid")).toBe("true");
    expect(sw.getAttribute("aria-describedby")).toBe(screen.getByText("Required").id);
    expect(sw.name).toBe("tos");
    expect(sw.required).toBe(true);
    expect(sw.closest(".nexa-switch")?.className).toContain("nexa-switch--success");
  });
});
