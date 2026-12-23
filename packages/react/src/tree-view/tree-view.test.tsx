import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TreeView } from "./tree-view";

afterEach(cleanup);
const items = [
  {
    value: "src",
    label: "src",
    children: [
      { value: "app", label: "App" },
      { value: "button", label: "Button" },
    ],
  },
  { value: "docs", label: "docs", lazy: true },
  { value: "off", label: "Off", disabled: true },
];
const row = (name: string) => screen.getByRole("treeitem", { name: new RegExp(`^${name}`) });
const names = () => screen.getAllByRole("treeitem").map((el) => el.getAttribute("data-value"));
const key = (name: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key: name, ...init });

describe("<TreeView>", () => {
  it("opens, selects and reports a press", () => {
    const onPress = vi.fn();
    const onSelected = vi.fn();
    render(<TreeView aria-label="Files" items={items} onItemPress={onPress} onSelectedChange={onSelected} />);
    fireEvent.click(row("src"));
    expect(names()).toEqual(["src", "app", "button", "docs", "off"]);
    expect(row("src").getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(row("App"));
    expect(row("App").getAttribute("aria-selected")).toBe("true");
    expect(onSelected).toHaveBeenLastCalledWith(["app"]);
    fireEvent.click(row("Off"));
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("works with the keyboard and has one Tab stop", () => {
    render(<TreeView aria-label="Files" items={items} />);
    expect(screen.getAllByRole("treeitem").filter((el) => el.tabIndex === 0)).toHaveLength(1);
    act(() => row("src").focus());
    key("ArrowRight");
    key("ArrowRight");
    expect(document.activeElement).toBe(row("App"));
    key("b");
    expect(document.activeElement).toBe(row("Button"));
    key(" ");
    expect(row("Button").getAttribute("aria-selected")).toBe("true");
    key("ArrowLeft");
    key("ArrowLeft");
    expect(document.activeElement).toBe(row("src"));
    expect(names()).toEqual(["src", "docs", "off"]);
  });

  it("selects a range", () => {
    const onSelected = vi.fn();
    render(
      <TreeView
        aria-label="Files"
        items={items}
        selection="multiple"
        defaultExpanded={["src"]}
        onSelectedChange={onSelected}
      />,
    );
    fireEvent.click(row("App"));
    fireEvent.click(row("docs"), { shiftKey: true });
    expect(onSelected).toHaveBeenLastCalledWith(["app", "button", "docs"]);
    fireEvent.click(row("Button"), { ctrlKey: true });
    expect(onSelected).toHaveBeenLastCalledWith(["app", "docs"]);
  });

  it("ticks what is inside", () => {
    render(<TreeView aria-label="Files" items={items} checkable defaultExpanded={["src"]} />);
    fireEvent.click(row("App"));
    expect(row("src").getAttribute("aria-checked")).toBe("mixed");
    fireEvent.click(row("src"));
    expect(row("Button").getAttribute("aria-checked")).toBe("true");
    expect(row("src").getAttribute("aria-checked")).toBe("true");
    expect(row("src").hasAttribute("aria-selected")).toBe(false);
  });

  it("searches", () => {
    const { rerender } = render(<TreeView aria-label="Files" items={items} query="but" />);
    expect(names()).toEqual(["src", "button"]);
    expect(document.querySelector("mark")?.textContent).toBe("But");
    fireEvent.click(row("src"));
    expect(names()).toEqual(["src"]);
    rerender(<TreeView aria-label="Files" items={items} query="zzz" />);
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Nothing found");
  });

  it("fetches rows, and can try again after a failure", async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([{ value: "guide", label: "Guide" }]);
    render(<TreeView aria-label="Files" items={items} loadChildren={load} />);
    fireEvent.click(row("docs"));
    expect(row("docs").getAttribute("aria-busy")).toBe("true");
    await act(async () => {});
    expect(row("docs").textContent).toContain("Couldn't load");
    expect(row("docs").getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(row("docs"));
    await act(async () => {});
    expect(names()).toContain("guide");
    expect(row("docs").textContent).toBe("docs");
    expect(load).toHaveBeenCalledTimes(2);
  });
});
