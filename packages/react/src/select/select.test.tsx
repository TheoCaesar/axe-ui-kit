import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog";
import { Select } from "./select";

afterEach(cleanup);

const options = [
  { value: "s", label: "Small" },
  { value: "m", label: "Medium" },
  { value: "l", label: "Large", disabled: true },
  { value: "xl", label: "Extra large" },
];
const field = () => screen.getByRole("combobox");
const press = (key: string, init = {}) => fireEvent.keyDown(field(), { key, ...init });
const list = () => screen.queryByRole("listbox");
const option = (name: string) => screen.getByRole("option", { name });
const active = () => {
  const id = field().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id)?.textContent : undefined;
};

describe("<Select>", () => {
  it("chooses with the mouse", () => {
    const onValueChange = vi.fn();
    render(<Select label="Size" options={options} onValueChange={onValueChange} />);
    expect(screen.getByRole("combobox", { name: "Size" }).textContent).toBe("Select…");
    fireEvent.click(field());
    expect(screen.getByRole("listbox", { name: "Size" }).id).toBe(field().getAttribute("aria-controls"));
    fireEvent.click(option("Large"));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(option("Medium"));
    expect(onValueChange).toHaveBeenCalledWith("m");
    expect(field().textContent).toBe("Medium");
    expect(list()).toBeNull();
  });

  it("works from the keyboard", () => {
    render(<Select label="Size" options={options} defaultValue="m" clearable />);
    act(() => field().focus());
    press("ArrowDown");
    expect(active()).toBe("Medium");
    press("ArrowDown");
    expect(active()).toBe("Extra large"); // skips the disabled one
    press("Enter");
    expect(field().textContent).toBe("Extra large");
    press("s");
    expect(active()).toBe("Small");
    press("Escape");
    expect(list()).toBeNull();
    expect(field().textContent).toBe("Extra large");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(field().textContent).toBe("Select…");
    expect(document.activeElement).toBe(field());
  });

  it("chooses and closes on Tab, and closes on blur", () => {
    render(<Select label="Size" options={options} />);
    act(() => field().focus());
    press("Enter");
    expect(press("Tab")).toBe(true); // the browser moves focus
    expect(field().textContent).toBe("Small");
    press("Enter");
    act(() => field().blur());
    expect(list()).toBeNull();
  });

  it("chooses several, up to a maximum", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Select
        multiple
        name="size"
        options={options}
        maxSelected={2}
        maxShown={1}
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(field());
    expect(list()!.getAttribute("aria-multiselectable")).toBe("true");
    for (const name of ["Small", "Medium", "Extra large"]) fireEvent.click(option(name));
    expect(onValueChange).toHaveBeenLastCalledWith(["s", "m"]);
    expect(list()).toBeTruthy();
    expect(field().textContent).toBe("Small & 1 more");
    expect([...container.querySelectorAll<HTMLInputElement>("[name=size]")].map((i) => i.value)).toEqual([
      "s",
      "m",
    ]);
  });

  it("translates the text for the rest", () => {
    render(
      <Select
        multiple
        options={options}
        maxShown={1}
        moreText={(count) => `en nog ${count}`}
        defaultValue={["s", "m"]}
      />,
    );
    expect(field().textContent).toBe("Small en nog 1");
  });

  it("shows errors and doesn't open while disabled or read-only", () => {
    const { rerender } = render(
      <Select label="Size" options={options} invalid errorText="Pick one" required />,
    );
    expect(document.getElementById(field().getAttribute("aria-describedby")!)!.textContent).toBe("Pick one");
    expect(field().getAttribute("aria-required")).toBe("true");
    rerender(<Select label="Size" options={options} disabled />);
    fireEvent.click(field());
    expect(field().hasAttribute("tabindex")).toBe(false);
    rerender(<Select label="Size" options={options} readOnly />);
    fireEvent.click(field());
    press("ArrowDown");
    expect(list()).toBeNull();
  });

  it("groups options and draws them your way", () => {
    render(
      <Select
        defaultOpen
        aria-label="Food"
        options={[
          { value: "a", label: "Apple", group: "Fruit" },
          { value: "b", label: "Leek", group: "Vegetables" },
        ]}
        renderOption={(o) => <b>{o.label}!</b>}
      />,
    );
    expect(screen.getByRole("group", { name: "Fruit" }).textContent).toContain("Apple!");
    expect(screen.getByRole("listbox", { name: "Food" })).toBeTruthy();
  });

  it("closes only itself inside a dialog, and Tab stays in the dialog", () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={false}>
          <DialogTitle>Order</DialogTitle>
          <button>First</button>
          <Select label="Size" options={options} />
        </DialogContent>
      </Dialog>,
    );
    act(() => field().focus());
    press("Enter");
    press("Escape");
    expect(list()).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
    press("Enter");
    press("Tab");
    expect(document.activeElement?.textContent).toBe("First");
  });
});
