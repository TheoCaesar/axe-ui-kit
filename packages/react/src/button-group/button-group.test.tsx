import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../button/button";
import { ButtonGroup, ButtonGroupText } from "./button-group";

afterEach(cleanup);

describe("<ButtonGroup>", () => {
  it("gives its look to the buttons, unless they choose their own", () => {
    render(
      <ButtonGroup aria-label="File" variant="secondary" size="sm" className="mine">
        <Button>Save</Button>
        <ButtonGroupText>or</ButtonGroupText>
        <Button variant="danger">Delete</Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "File" }).className).toBe(
      "nexa-button-group nexa-button-group--horizontal nexa-button-group--attached mine",
    );
    expect(screen.getByRole("button", { name: "Save" }).className).toContain("--secondary nexa-button--sm");
    expect(screen.getByRole("button", { name: "Delete" }).className).toContain("--danger nexa-button--sm");
    expect(screen.getByText("or").className).toBe("nexa-button-group__text");
  });

  it("switches all buttons off", () => {
    const onClick = vi.fn();
    render(
      <ButtonGroup disabled>
        <Button onClick={onClick}>Save</Button>
      </ButtonGroup>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole<HTMLButtonElement>("button").disabled).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
  });
});
