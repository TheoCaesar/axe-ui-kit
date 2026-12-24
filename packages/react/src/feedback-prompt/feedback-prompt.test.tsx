import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FeedbackPrompt } from "./feedback-prompt";

afterEach(cleanup);

describe("<FeedbackPrompt>", () => {
  it("asks, takes a comment and says thanks", () => {
    const [onRate, onSubmit] = [vi.fn(), vi.fn()];
    render(<FeedbackPrompt onRate={onRate} onSubmit={onSubmit} />);
    expect(screen.getByRole("group", { name: "Was this helpful?" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "No" }));
    expect(onRate).toHaveBeenCalledWith("down");
    expect(screen.getByRole("button", { name: "No" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " Too short " } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).toHaveBeenCalledWith({ rating: "down", comment: "Too short" });
    expect(document.activeElement?.textContent).toBe("Thank you for your feedback!");
  });

  it("can stop after the rating", () => {
    const onSubmit = vi.fn();
    render(<FeedbackPrompt scale="faces" comment={false} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Great" }));
    expect(onSubmit).toHaveBeenCalledWith({ rating: "4", comment: "" });
    expect(screen.getByRole("status").textContent).toContain("Thank you");
  });
});
