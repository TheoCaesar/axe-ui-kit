import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "./input";

afterEach(cleanup);

describe("<Input>", () => {
  it("links label, helper text and input", () => {
    render(<Input label="Email" helperText="We never share it" />);
    const input = screen.getByLabelText("Email");
    const helper = screen.getByText("We never share it");
    expect(input.getAttribute("aria-describedby")).toBe(helper.id);
    expect(input.closest(".nexa-input")?.className).toBe("nexa-input nexa-input--outline nexa-input--md");
  });

  it("shows the error text instead of the helper when invalid", () => {
    render(<Input label="Email" helperText="Help" errorText="Required" invalid />);
    const input = screen.getByLabelText("Email");
    expect(screen.queryByText("Help")).toBeNull();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Required").id);
  });

  it("works uncontrolled", () => {
    const onValueChange = vi.fn();
    render(<Input label="Name" defaultValue="Ada" onValueChange={onValueChange} />);
    const input = screen.getByLabelText<HTMLInputElement>("Name");
    expect(input.value).toBe("Ada");
    fireEvent.change(input, { target: { value: "Grace" } });
    expect(input.value).toBe("Grace");
    expect(onValueChange).toHaveBeenCalledWith("Grace");
  });

  it("works controlled", () => {
    function Controlled() {
      const [value, setValue] = useState("");
      return (
        <>
          <Input label="Name" value={value} onValueChange={(v) => setValue(v.toUpperCase())} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    const input = screen.getByLabelText<HTMLInputElement>("Name");
    fireEvent.change(input, { target: { value: "ada" } });
    expect(input.value).toBe("ADA");
  });

  it("clears with the button and with Escape", () => {
    const onClear = vi.fn();
    render(<Input label="Search" clearable defaultValue="cats" onClear={onClear} />);
    const input = screen.getByLabelText<HTMLInputElement>("Search");
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(input.value).toBe("");
    expect(onClear).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();

    fireEvent.change(input, { target: { value: "dogs" } });
    fireEvent.keyDown(input, { key: "Escape" });
    expect(input.value).toBe("");
  });

  it("renders prefix, suffix, counter and native states", () => {
    render(
      <Input
        label="Site"
        prefix="https://"
        suffix=".com"
        maxLength={10}
        showCount
        defaultValue="abc"
        readOnly
        required
      />,
    );
    const input = screen.getByLabelText<HTMLInputElement>(/Site/);
    expect(screen.getByText("https://")).toBeTruthy();
    expect(screen.getByText(".com")).toBeTruthy();
    expect(screen.getByText("3 / 10")).toBeTruthy();
    expect(input.readOnly).toBe(true);
    expect(input.required).toBe(true);
    expect(input.maxLength).toBe(10);
  });

  it("forwards ref and native props", () => {
    let node: HTMLInputElement | null = null;
    render(<Input aria-label="Plain" type="email" name="email" ref={(el) => void (node = el)} />);
    expect(node).toBe(screen.getByLabelText("Plain"));
    expect(screen.getByLabelText("Plain").getAttribute("name")).toBe("email");
  });
});
