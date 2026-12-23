import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox } from "./combobox";

afterEach(cleanup);

const options = [
  { value: "br", label: "Brazil" },
  { value: "nl", label: "Netherlands", keywords: ["Holland"] },
  { value: "no", label: "Norway" },
];
const field = () => screen.getByRole<HTMLInputElement>("combobox");
const press = (key: string) => fireEvent.keyDown(field(), { key });
const type = (text: string) => fireEvent.change(field(), { target: { value: text } });
const names = () => screen.queryAllByRole("option").map((o) => o.textContent);
const chips = () => [...document.querySelectorAll(".nexa-combobox__chip")].map((c) => c.textContent);

describe("<Combobox>", () => {
  it("filters while typing and chooses the first match with Enter", () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Country" options={options} onValueChange={onValueChange} />);
    act(() => screen.getByLabelText("Country").focus());
    type("holl");
    expect(names()).toEqual(["Netherlands"]);
    type("n");
    expect(names()).toEqual(["Netherlands", "Norway"]);
    expect(document.querySelector("mark")?.textContent).toBe("N");
    press("ArrowDown");
    press("Enter");
    expect(onValueChange).toHaveBeenCalledWith("no");
    expect(field().value).toBe("Norway");
    expect(names()).toEqual([]);
  });

  it("puts the chosen text back when leaving, and clears when emptied", () => {
    const onValueChange = vi.fn();
    render(<Combobox label="Country" options={options} defaultValue="br" onValueChange={onValueChange} />);
    act(() => field().focus());
    type("xyz");
    expect(screen.getByRole("status").textContent).toBe("No results");
    act(() => field().blur());
    expect(field().value).toBe("Brazil");
    expect(onValueChange).not.toHaveBeenCalled();
    type("");
    expect(onValueChange).toHaveBeenCalledWith(null);
  });

  it("shows several values as chips", () => {
    const onValueChange = vi.fn();
    render(
      <Combobox multiple hideSelected label="Countries" options={options} onValueChange={onValueChange} />,
    );
    fireEvent.click(field());
    fireEvent.click(screen.getByRole("option", { name: "Brazil" }));
    expect(names()).toEqual(["Netherlands", "Norway"]);
    fireEvent.click(screen.getByRole("option", { name: "Norway" }));
    expect(chips()).toEqual(["Brazil", "Norway"]);
    press("Backspace");
    expect(chips()).toEqual(["Brazil"]);
    fireEvent.click(screen.getByRole("button", { name: "Remove Brazil" }));
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });

  it("creates options", () => {
    const onCreateOption = vi.fn();
    const onValueChange = vi.fn();
    render(
      <Combobox
        creatable
        label="Country"
        options={options}
        onCreateOption={onCreateOption}
        onValueChange={onValueChange}
      />,
    );
    type("Atlantis ");
    press("Enter");
    expect(onCreateOption).toHaveBeenCalledWith("Atlantis");
    expect(onValueChange).toHaveBeenCalledWith("Atlantis");
    expect(field().value).toBe("Atlantis");
  });

  it("works with options from a server and remembers chosen labels", () => {
    function Remote() {
      const [text, setText] = useState("");
      const found = text ? options.filter((o) => o.label.toLowerCase().startsWith(text)) : [];
      return <Combobox label="Country" options={found} filter={false} onInputChange={setText} />;
    }
    render(<Remote />);
    type("nor");
    expect(names()).toEqual(["Norway"]);
    press("Enter");
    expect(field().value).toBe("Norway"); // the list is empty again by now
  });

  it("Escape closes first, then clears", () => {
    render(<Combobox clearable label="Country" options={options} defaultValue="br" />);
    press("ArrowDown");
    press("Escape");
    expect(names()).toEqual([]);
    expect(field().value).toBe("Brazil");
    press("Escape");
    expect(field().value).toBe("");
  });
});
