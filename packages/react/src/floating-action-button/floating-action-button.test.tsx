import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FloatingActionButton } from "./floating-action-button";

afterEach(cleanup);

describe("<FloatingActionButton>", () => {
  it("is a button with a name", () => {
    const onClick = vi.fn();
    const { rerender } = render(<FloatingActionButton label="New note" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "New note" }));
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<FloatingActionButton label="New note" extended />);
    expect(screen.getByRole("button", { name: "New note" }).textContent).toBe("New note");
  });

  it("opens more actions, with the keyboard too", () => {
    const [onPhoto, onFile] = [vi.fn(), vi.fn()];
    render(
      <FloatingActionButton
        label="Add"
        actions={[
          { label: "Photo", onClick: onPhoto },
          { label: "Scan", disabled: true },
          { label: "File", onClick: onFile },
        ]}
      />,
    );
    const button = screen.getByRole("button", { name: "Add" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toBe("File");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toBe("Photo");
    fireEvent.click(document.activeElement!);
    expect(onPhoto).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("closes with Escape and a press outside", () => {
    render(<FloatingActionButton label="Add" actions={[{ label: "Photo" }]} />);
    const button = screen.getByRole("button", { name: "Add" });
    fireEvent.click(button);
    expect(screen.getByRole("menu", { name: "Add" })).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(button);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
