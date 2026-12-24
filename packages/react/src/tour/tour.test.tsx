import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tour, type TourProps } from "./tour";

afterEach(cleanup);

function App(props: Partial<TourProps>) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Start</button>
      <input id="search" />
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { title: "Welcome", content: "A short tour." },
          { target: "#search", title: "Search", content: "Find anything." },
        ]}
        {...props}
      />
    </>
  );
}
const start = () => {
  const button = screen.getByRole("button", { name: "Start" });
  button.focus();
  fireEvent.click(button);
  return button;
};

describe("<Tour>", () => {
  it("goes through its steps", () => {
    const onFinish = vi.fn();
    render(<App onFinish={onFinish} />);
    const button = start();
    const panel = screen.getByRole("dialog", { name: "Welcome" });
    expect(document.activeElement).toBe(panel);
    expect(panel.hasAttribute("data-center")).toBe(true);
    expect(screen.getByText("1 of 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("dialog", { name: "Search" }).hasAttribute("data-center")).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("works with the keyboard", () => {
    render(<App />);
    const button = start();
    const key = (name: string, extra = {}) =>
      fireEvent.keyDown(document.activeElement!, { key: name, ...extra });
    key("ArrowRight");
    expect(screen.getByRole("dialog", { name: "Search" })).toBe(document.activeElement);
    key("ArrowLeft");
    expect(screen.getByRole("dialog", { name: "Welcome" })).toBeTruthy();
    key("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Stop the tour" }));
    key("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});
