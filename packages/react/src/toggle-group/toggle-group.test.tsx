import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toggle, ToggleGroup, ToggleGroupItem } from "./toggle-group";

afterEach(cleanup);

describe("<Toggle>", () => {
  it("stays pressed", () => {
    const onPressedChange = vi.fn();
    render(<Toggle onPressedChange={onPressedChange}>Mute</Toggle>);
    const button = screen.getByRole("button", { name: "Mute", pressed: false });
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(onPressedChange).toHaveBeenCalledWith(true);
  });
});

function Align(props: Partial<ComponentProps<typeof ToggleGroup>>) {
  return (
    <ToggleGroup aria-label="Align" {...props}>
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="center" disabled>
        Center
      </ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
  );
}

describe("<ToggleGroup>", () => {
  it("is one Tab stop; arrows move without pressing", () => {
    const onValueChange = vi.fn();
    render(<Align onValueChange={onValueChange} />);
    const left = screen.getByRole("button", { name: "Left" });
    const right = screen.getByRole("button", { name: "Right" });
    expect([left.tabIndex, right.tabIndex]).toEqual([0, -1]);
    act(() => left.focus());
    fireEvent.keyDown(left, { key: "ArrowRight" });
    expect(document.activeElement).toBe(right);
    expect([left.tabIndex, right.tabIndex]).toEqual([-1, 0]);
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(right);
    expect(onValueChange).toHaveBeenLastCalledWith(["right"]);
    fireEvent.click(right);
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("acts as radio buttons when one must be on", () => {
    render(<Align defaultValue={["right"]} allowEmpty={false} />);
    const right = screen.getByRole("radio", { name: "Right", checked: true });
    expect(right.tabIndex).toBe(0);
    act(() => right.focus());
    fireEvent.keyDown(right, { key: "ArrowDown" });
    const left = screen.getByRole("radio", { name: "Left" });
    expect(document.activeElement).toBe(left);
    expect(left.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(left);
    expect(left.getAttribute("aria-checked")).toBe("true");
  });

  it("chooses several and fills in a form", () => {
    const { container } = render(
      <form>
        <Align selection="multiple" name="align" />
      </form>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Left" }));
    fireEvent.click(screen.getByRole("button", { name: "Right" }));
    expect(new FormData(container.querySelector("form")!).getAll("align")).toEqual(["left", "right"]);
  });
});
