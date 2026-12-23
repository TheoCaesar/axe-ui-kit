import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Textarea } from "./textarea";

afterEach(cleanup);

describe("<Textarea>", () => {
  it("renders a labelled textarea with helper text and counter", () => {
    render(
      <Textarea label="Bio" helperText="Tell us about you" maxLength={100} showCount defaultValue="Hi" />,
    );
    const field = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Bio" });
    expect(field.tagName).toBe("TEXTAREA");
    expect(field.rows).toBe(3);
    expect(screen.getByText("2 / 100")).toBeTruthy();
    expect(field.getAttribute("aria-describedby")).toBe(
      `${screen.getByText("Tell us about you").id} ${screen.getByText("2 / 100").id}`,
    );
  });

  it("updates uncontrolled and reports the value", () => {
    const onValueChange = vi.fn();
    render(<Textarea label="Bio" onValueChange={onValueChange} maxLength={10} showCount />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "hello" } });
    expect(onValueChange).toHaveBeenCalledWith("hello");
    expect(screen.getByText("5 / 10")).toBeTruthy();
  });

  it("works controlled", () => {
    function Controlled() {
      const [text, setText] = useState("");
      return <Textarea aria-label="Note" value={text} onValueChange={(v) => setText(v.toUpperCase())} />;
    }
    render(<Controlled />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    fireEvent.change(field, { target: { value: "abc" } });
    expect(field.value).toBe("ABC");
  });

  it("shows the error and native states", () => {
    render(<Textarea label="Bio" invalid required readOnly errorText="Too short" />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe(screen.getByText("Too short").id);
    expect(field.required).toBe(true);
    expect(field.readOnly).toBe(true);
  });

  it("sets an inline height when auto-resizing", () => {
    render(<Textarea aria-label="Grows" autoResize rows={2} />);
    const field = screen.getByRole<HTMLTextAreaElement>("textbox");
    // jsdom has no layout (scrollHeight 0), so this is the minimum: 2 rows × 1.5 × 16px.
    expect(field.style.height).toBe("48px");
    expect(field.closest(".nexa-textarea")?.className).toContain("nexa-textarea--resize-none");
  });
});
