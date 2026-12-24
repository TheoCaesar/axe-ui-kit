import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineEdit } from "./inline-edit";

afterEach(cleanup);
const open = () => fireEvent.click(screen.getByRole("button", { name: /^Edit/ }));
const type = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });

describe("<InlineEdit>", () => {
  it("saves with Enter, and gives the focus back", () => {
    const onValueChange = vi.fn();
    render(<InlineEdit label="Name" defaultValue="Roadmap" onValueChange={onValueChange} />);
    expect(screen.getByRole("button", { name: "Edit Name: Roadmap" })).toBeTruthy();
    open();
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
    type("Plan");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onValueChange).toHaveBeenCalledWith("Plan");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Edit Name: Plan" }));
  });

  it("cancels with Escape, and by leaving when saveOnBlur is off", () => {
    const onValueChange = vi.fn();
    render(<InlineEdit label="Name" defaultValue="A" onValueChange={onValueChange} saveOnBlur={false} />);
    open();
    type("B");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" });
    open();
    type("C");
    fireEvent.blur(screen.getByRole("textbox"));
    expect(screen.getByRole("button").textContent).toContain("A");
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("saves by leaving, and with its button", () => {
    const onValueChange = vi.fn();
    render(<InlineEdit label="Name" onValueChange={onValueChange} placeholder="No name" />);
    expect(screen.getByRole("button", { name: "Edit Name: No name" })).toBeTruthy();
    open();
    type("A");
    fireEvent.blur(screen.getByRole("textbox"));
    open();
    type("B");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onValueChange.mock.calls.flat()).toEqual(["A", "B"]);
  });

  it("says what is wrong and stays open", () => {
    render(
      <InlineEdit label="Name" defaultValue="A" validate={(value) => (value ? null : "Give it a name")} />,
    );
    open();
    type("");
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(screen.getByRole("alert").textContent).toBe("Give it a name");
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true");
    type("B");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("has several lines, and a value for a form", () => {
    const { container } = render(<InlineEdit label="Text" defaultValue="A" multiline name="text" />);
    expect(container.querySelector<HTMLInputElement>("input[type=hidden]")?.value).toBe("A");
    open();
    const field = screen.getByRole("textbox");
    expect(field.tagName).toBe("TEXTAREA");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(screen.getByRole("textbox")).toBe(field);
    fireEvent.keyDown(field, { key: "Enter", ctrlKey: true });
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
