import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Alert } from "./alert";

afterEach(cleanup);

describe("<Alert>", () => {
  it("renders a polite status with title, message and icon", () => {
    const { container } = render(<Alert title="Saved">Your changes are live.</Alert>);
    const alert = screen.getByRole("status");
    expect(alert.className).toBe("nexa-alert nexa-alert--info nexa-alert--subtle");
    expect(alert.getAttribute("data-status")).toBe("info");
    expect(screen.getByText("Saved").className).toBe("nexa-alert__title");
    expect(screen.getByText("Your changes are live.").className).toBe("nexa-alert__description");
    expect(container.querySelector(".nexa-alert__icon svg")).not.toBeNull();
  });

  it("is an assertive alert for errors, with an action", () => {
    render(
      <Alert status="danger" variant="solid" action={<button>Retry</button>}>
        Upload failed.
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert.className).toContain("nexa-alert--danger");
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });

  it("supports custom icons, no icon and no role", () => {
    const { container, rerender } = render(<Alert icon={<span data-testid="custom" />}>Hi</Alert>);
    expect(screen.getByTestId("custom")).toBeTruthy();
    rerender(
      <Alert icon={false} role="none">
        Hi
      </Alert>,
    );
    expect(container.querySelector(".nexa-alert__icon")).toBeNull();
    expect(container.querySelector(".nexa-alert")?.getAttribute("role")).toBeNull();
  });

  it("closes uncontrolled", () => {
    const onOpenChange = vi.fn();
    render(
      <Alert closable onOpenChange={onOpenChange} closeLabel="Close message">
        Bye
      </Alert>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close message" }));
    expect(screen.queryByText("Bye")).toBeNull();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("works controlled", () => {
    function Controlled() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Alert closable open={open} onOpenChange={setOpen}>
            Message
          </Alert>
          <button onClick={() => setOpen(true)}>Show again</button>
        </>
      );
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Message")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show again" }));
    expect(screen.getByText("Message")).toBeTruthy();
  });
});
