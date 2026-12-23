import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TagsInput } from "./tags-input";

afterEach(cleanup);
const field = () => screen.getByRole<HTMLInputElement>("textbox", { name: /Tags/ });
const tags = () =>
  [...document.querySelectorAll(".nexa-tags-input__tag-label")].map((tag) => tag.textContent);
const type = (value: string) => fireEvent.change(field(), { target: { value } });

describe("<TagsInput>", () => {
  it("adds with Enter, a comma and by pasting", () => {
    const onValueChange = vi.fn();
    render(<TagsInput label="Tags" onValueChange={onValueChange} />);
    type("red");
    fireEvent.keyDown(field(), { key: "Enter" });
    type("green,");
    expect(field().value).toBe("");
    fireEvent.paste(field(), { clipboardData: { getData: () => "blue\nwhite" } });
    expect(tags()).toEqual(["red", "green", "blue", "white"]);
    expect(onValueChange).toHaveBeenLastCalledWith(["red", "green", "blue", "white"]);
    expect(screen.getByRole("status").textContent).toBe("blue, white added");
  });

  it("removes with the keyboard and keeps focus close", () => {
    render(<TagsInput label="Tags" defaultValue={["a", "b", "c"]} />);
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "Backspace" });
    const last = screen.getByRole("button", { name: "Remove c" });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: "ArrowLeft" });
    fireEvent.keyDown(document.activeElement!, { key: "Delete" });
    expect(tags()).toEqual(["a", "c"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove c" }));
    fireEvent.keyDown(document.activeElement!, { key: "Backspace" });
    expect(document.activeElement).toBe(field());
  });

  it("says why a tag is refused, until you type again", () => {
    const onReject = vi.fn();
    render(<TagsInput label="Tags" defaultValue={["a"]} max={2} onReject={onReject} />);
    expect(screen.getByText("1 / 2")).toBeTruthy();
    type("a,");
    expect(field().value).toBe("a");
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(document.querySelector(".nexa-input__error")!.textContent).toBe("a is already there");
    expect(onReject).toHaveBeenCalledWith([{ tag: "a", reason: "duplicate" }]);
    type("ab");
    expect(document.querySelector(".nexa-input__error")).toBeNull();
  });

  it("sends one value per tag, and clears", () => {
    render(
      <form>
        <TagsInput label="Tags" name="tag" required clearable defaultValue={["a", "b"]} />
      </form>,
    );
    expect(new FormData(document.querySelector("form")!).getAll("tag")).toEqual(["a", "b"]);
    // With tags the empty text field is fine.
    expect(field().required).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Remove all" }));
    expect(tags()).toEqual([]);
    expect(field().required).toBe(true);
  });

  it("leaves Enter to the form when there is no text", () => {
    render(<TagsInput label="Tags" readOnly defaultValue={["a"]} />);
    expect(fireEvent.keyDown(field(), { key: "Enter" })).toBe(true);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
