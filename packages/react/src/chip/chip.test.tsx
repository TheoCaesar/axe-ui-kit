import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Chip, ChipGroup } from "./chip";

afterEach(cleanup);

describe("<Chip>", () => {
  it("is plain text by default", () => {
    const { container } = render(<Chip color="info">Design</Chip>);
    expect(container.firstElementChild?.className).toContain("nexa-chip--info");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("becomes a button or a link", () => {
    const onClick = vi.fn();
    render(
      <>
        <Chip onClick={onClick}>Add</Chip>
        <Chip href="/docs">Docs</Chip>
        <Chip href="/docs" onClick={onClick} disabled>
          Off
        </Chip>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Docs" }).getAttribute("href")).toBe("/docs");

    const off = screen.getByRole("link", { name: "Off" });
    expect(off.getAttribute("href")).toBeNull();
    expect(off.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(off);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("switches on and off", () => {
    const onSelectedChange = vi.fn();
    const { container } = render(
      <Chip selectable onSelectedChange={onSelectedChange}>
        In stock
      </Chip>,
    );
    const button = screen.getByRole("button", { name: "In stock" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector(".nexa-chip--selected svg")).not.toBeNull();
  });

  it("can be removed with the button and the keyboard", () => {
    const onRemove = vi.fn();
    const { rerender } = render(
      <Chip onRemove={onRemove} onClick={() => {}}>
        design
      </Chip>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove design" }));
    fireEvent.keyDown(screen.getByRole("button", { name: "design" }), { key: "Delete" });
    fireEvent.keyDown(screen.getByRole("button", { name: "design" }), { key: "a" });
    expect(onRemove).toHaveBeenCalledTimes(2);

    rerender(
      <Chip onRemove={onRemove} disabled>
        design
      </Chip>,
    );
    expect(screen.getByRole("button", { name: "Remove design" }).hasAttribute("disabled")).toBe(true);
  });
});

describe("<ChipGroup>", () => {
  it("chooses one, and passes its look on", () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <ChipGroup
        aria-label="Size"
        selection="single"
        allowEmpty={false}
        size="lg"
        defaultValue={["m"]}
        onValueChange={onValueChange}
      >
        <Chip value="s">Small</Chip>
        <Chip value="m" size="sm">
          Medium
        </Chip>
      </ChipGroup>,
    );
    expect(screen.getByRole("group", { name: "Size" })).toBeTruthy();
    expect(container.querySelectorAll(".nexa-chip--lg")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Medium" }));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Small" }));
    expect(onValueChange).toHaveBeenCalledWith(["s"]);
    expect(screen.getByRole("button", { name: "Medium" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("moves focus to the neighbour of a removed chip, and to the group after the last", async () => {
    function Tags() {
      const [tags, setTags] = useState(["a", "b", "c"]);
      return (
        <ChipGroup aria-label="Tags">
          {tags.map((tag) => (
            <Chip key={tag} onRemove={() => setTags((all) => all.filter((one) => one !== tag))}>
              {tag}
            </Chip>
          ))}
        </ChipGroup>
      );
    }
    render(<Tags />);
    const remove = (name: string) => {
      const button = screen.getByRole("button", { name: `Remove ${name}` });
      button.focus();
      fireEvent.click(button);
    };
    remove("b");
    await waitFor(() => expect(document.activeElement?.getAttribute("aria-labelledby")).toBeTruthy());
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove c" }));
    remove("c");
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove a" })),
    );
    remove("a");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("group", { name: "Tags" })));
  });
});
