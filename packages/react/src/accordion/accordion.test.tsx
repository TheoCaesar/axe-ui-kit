import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from "./accordion";

afterEach(cleanup);

function Basic(props: AccordionProps) {
  return (
    <Accordion {...props}>
      {["One", "Two", "Three"].map((name) => (
        <AccordionItem key={name} value={name} disabled={name === "Two"}>
          <AccordionTrigger>{name}</AccordionTrigger>
          <AccordionContent>Content {name}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
const trigger = (name: string) => screen.getByRole("button", { name });
const isOpen = (name: string) => trigger(name).getAttribute("aria-expanded") === "true";

describe("<Accordion>", () => {
  it("opens one item at a time and links trigger and panel", () => {
    const onValueChange = vi.fn();
    render(<Basic onValueChange={onValueChange} headingLevel={2} />);
    fireEvent.click(trigger("One"));
    expect(isOpen("One")).toBe(true);
    const panel = document.getElementById(trigger("One").getAttribute("aria-controls")!)!;
    expect(panel.getAttribute("aria-labelledby")).toBe(trigger("One").id);
    expect(panel.hasAttribute("inert")).toBe(false);
    fireEvent.click(trigger("Three"));
    expect(isOpen("One")).toBe(false);
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(onValueChange).toHaveBeenLastCalledWith(["Three"]);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3);
  });

  it("supports multiple and non-collapsible", () => {
    const { rerender } = render(<Basic key="a" multiple defaultValue={["One"]} />);
    fireEvent.click(trigger("Three"));
    expect(isOpen("One") && isOpen("Three")).toBe(true);
    rerender(<Basic key="b" collapsible={false} defaultValue={["One"]} />);
    fireEvent.click(trigger("One"));
    expect(isOpen("One")).toBe(true);
    expect(trigger("One").getAttribute("aria-disabled")).toBe("true");
  });

  it("can be controlled", () => {
    const onValueChange = vi.fn();
    render(<Basic value={[]} onValueChange={onValueChange} />);
    fireEvent.click(trigger("One"));
    expect(onValueChange).toHaveBeenCalledWith(["One"]);
    expect(isOpen("One")).toBe(false);
  });

  it("moves focus with the arrow keys, skipping disabled items", () => {
    render(<Basic />);
    trigger("One").focus();
    fireEvent.keyDown(trigger("One"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(trigger("Three"));
    fireEvent.keyDown(trigger("Three"), { key: "Home" });
    expect(document.activeElement).toBe(trigger("One"));
  });
});
