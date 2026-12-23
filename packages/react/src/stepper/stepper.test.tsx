import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Step,
  Stepper,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  type StepperProps,
} from "./stepper";

afterEach(cleanup);

function Basic(props: StepperProps) {
  return (
    <Stepper {...props}>
      <StepperList aria-label="Checkout">
        <Step label="Address" />
        <Step label="Payment" optional />
        <Step label="Review" error />
      </StepperList>
      <StepperPanel step={0}>Panel A</StepperPanel>
      <StepperPanel step={1}>Panel B</StepperPanel>
      <StepperPanel step="complete">Done</StepperPanel>
      <StepperPrevious>Back</StepperPrevious>
      <StepperNext>Next</StepperNext>
    </Stepper>
  );
}
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const current = () => document.querySelector("[aria-current=step] .nexa-stepper__label")?.textContent;

describe("<Stepper>", () => {
  it("walks through the steps to the end", () => {
    const onValueChange = vi.fn();
    render(<Basic onValueChange={onValueChange} />);
    expect(current()).toBe("Address");
    expect(button("Back").getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(button("Back"));
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.click(button("Next"));
    expect(button("Back").hasAttribute("aria-disabled")).toBe(false);
    expect(current()).toBe("Payment");
    expect(screen.getByRole("group", { name: "Payment" }).textContent).toBe("Panel B");
    expect(screen.getAllByRole("listitem")[0]!.textContent).toContain("Completed");
    fireEvent.click(button("Next"));
    fireEvent.click(button("Next"));
    expect(screen.getByText("Done").hidden).toBe(false);
    fireEvent.click(button("Next"));
    expect(onValueChange.mock.calls).toEqual([[1], [2], [3]]);
  });

  it("lets a linear stepper go back only", () => {
    render(<Basic defaultValue={1} clickable />);
    expect(screen.queryByRole("button", { name: /Review/ })).toBeNull();
    fireEvent.click(button(/Address/));
    expect(current()).toBe("Address");
    cleanup();
    render(<Basic clickable linear={false} />);
    fireEvent.click(button(/Review/));
    expect(current()).toBe("Review");
  });

  it("shows optional and error states", () => {
    render(<Basic />);
    expect(screen.getByText("Optional")).toBeTruthy();
    expect(screen.getByText("Error").className).toBe("nexa-stepper__status");
  });

  it("lets a click handler stop the step", () => {
    render(
      <Stepper>
        <StepperList>
          <Step label="A" />
          <Step label="B" />
        </StepperList>
        <StepperNext onClick={(event) => event.preventDefault()}>Next</StepperNext>
      </Stepper>,
    );
    fireEvent.click(button("Next"));
    expect(current()).toBe("A");
  });
});
