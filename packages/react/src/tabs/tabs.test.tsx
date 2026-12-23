import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tabs, TabsList, TabsPanel, TabsTrigger, type TabsProps } from "./tabs";

afterEach(cleanup);

function Example(props: TabsProps) {
  return (
    <Tabs {...props}>
      <TabsList aria-label="Settings">
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsPanel value="account">Account panel</TabsPanel>
      <TabsPanel value="billing">Billing panel</TabsPanel>
      <TabsPanel value="password">Password panel</TabsPanel>
      <TabsPanel value="team">Team panel</TabsPanel>
    </Tabs>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });
const visiblePanel = () => screen.getByRole("tabpanel");

describe("<Tabs>", () => {
  it("selects the first enabled tab by default and wires ARIA", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Settings" }).getAttribute("aria-orientation")).toBe(
      "horizontal",
    );
    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
    expect(tab("Account").tabIndex).toBe(0);
    expect(tab("Password").tabIndex).toBe(-1);
    expect(visiblePanel().textContent).toBe("Account panel");
    expect(visiblePanel().getAttribute("aria-labelledby")).toBe(tab("Account").id);
    expect(tab("Account").getAttribute("aria-controls")).toBe(visiblePanel().id);
  });

  it("selects on click and reports the change", () => {
    const onValueChange = vi.fn();
    render(<Example defaultValue="account" onValueChange={onValueChange} />);
    fireEvent.click(tab("Team"));
    expect(tab("Team").getAttribute("aria-selected")).toBe("true");
    expect(visiblePanel().textContent).toBe("Team panel");
    expect(onValueChange).toHaveBeenCalledWith("team");
  });

  it("moves with arrows, skips disabled tabs, wraps, and selects automatically", () => {
    render(<Example />);
    tab("Account").focus();
    fireEvent.keyDown(tab("Account"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Password"));
    expect(tab("Password").getAttribute("aria-selected")).toBe("true");

    fireEvent.keyDown(tab("Password"), { key: "End" });
    expect(document.activeElement).toBe(tab("Team"));
    fireEvent.keyDown(tab("Team"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Account"));
    fireEvent.keyDown(tab("Account"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tab("Team"));
    fireEvent.keyDown(tab("Team"), { key: "Home" });
    expect(document.activeElement).toBe(tab("Account"));
  });

  it("only moves focus in manual mode", () => {
    render(<Example activationMode="manual" />);
    tab("Account").focus();
    fireEvent.keyDown(tab("Account"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Password"));
    expect(tab("Account").getAttribute("aria-selected")).toBe("true");
    fireEvent.click(tab("Password")); // Enter/Space on a button fire click
    expect(tab("Password").getAttribute("aria-selected")).toBe("true");
  });

  it("uses Up/Down when vertical and reverses arrows in RTL", () => {
    render(<Example orientation="vertical" />);
    tab("Account").focus();
    fireEvent.keyDown(tab("Account"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Account"));
    fireEvent.keyDown(tab("Account"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(tab("Password"));
    cleanup();

    render(<Example dir="rtl" />);
    tab("Account").focus();
    fireEvent.keyDown(tab("Account"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(tab("Password"));
  });

  it("does not wrap when loop is off", () => {
    render(<Example loop={false} defaultValue="team" />);
    tab("Team").focus();
    fireEvent.keyDown(tab("Team"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(tab("Team"));
  });

  it("works controlled", () => {
    function Controlled() {
      const [value, setValue] = useState("password");
      return (
        <>
          <Example value={value} onValueChange={setValue} />
          <output>{value}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(visiblePanel().textContent).toBe("Password panel");
    fireEvent.click(tab("Account"));
    expect(screen.getByRole("status").textContent).toBe("account");
  });
});

describe("<TabsTrigger> icons and badges", () => {
  const Icon = () => <svg data-testid="icon" />;

  it("renders icon, label and capped badge, and names the tab from label + badge", () => {
    render(
      <Tabs iconPosition="top">
        <TabsList aria-label="Mail">
          <TabsTrigger value="inbox" icon={<Icon />} badge={120}>
            Inbox
          </TabsTrigger>
          <TabsTrigger value="home" icon={<Icon />} aria-label="Home" />
          <TabsTrigger value="spam" badge={0}>
            Spam
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    const inbox = screen.getByRole("tab", { name: "Inbox 99+" });
    expect(inbox.querySelector(".nexa-tabs__icon")?.getAttribute("aria-hidden")).toBe("true");
    expect(inbox.querySelector(".nexa-tabs__badge")?.textContent).toBe("99+");
    expect(inbox.closest(".nexa-tabs")?.classList.contains("nexa-tabs--icon-top")).toBe(true);

    const home = screen.getByRole("tab", { name: "Home" });
    expect(home.classList.contains("nexa-tabs__tab--icon-only")).toBe(true);
    expect(home.querySelector(".nexa-tabs__label")).toBeNull();

    expect(screen.getByRole("tab", { name: "Spam" }).querySelector(".nexa-tabs__badge")).toBeNull();
  });
});
