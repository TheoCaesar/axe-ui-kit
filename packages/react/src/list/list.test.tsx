import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { List, ListGroup, ListItem } from "./list";

afterEach(cleanup);

describe("<List>", () => {
  it("renders rows with their parts", () => {
    const { container } = render(
      <List variant="outline" divided>
        <ListItem start={<i />} description="Admin" end="2 min" action={<button>More</button>}>
          Ada
        </ListItem>
      </List>,
    );
    expect(screen.getByRole("list").className).toBe(
      "nexa-list nexa-list--outline nexa-list--md nexa-list--divided",
    );
    expect(container.querySelector(".nexa-list__title")?.textContent).toBe("Ada");
    expect(container.querySelector(".nexa-list__description")?.textContent).toBe("Admin");
    expect(container.querySelector(".nexa-list__end")?.textContent).toBe("2 min");
    expect(screen.getByRole("button", { name: "More" }).closest(".nexa-list__main")).toBeNull();
  });

  it("is an <ol> with numbers when ordered", () => {
    render(<List ordered />);
    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    expect(list.className).toContain("nexa-list--decimal");
  });

  it("has rows that are buttons and links", () => {
    const onClick = vi.fn();
    render(
      <List>
        <ListItem onClick={onClick} selected>
          Inbox
        </ListItem>
        <ListItem onClick={onClick} disabled>
          Spam
        </ListItem>
        <ListItem href="/sent">Sent</ListItem>
      </List>,
    );
    const inbox = screen.getByRole("button", { name: "Inbox" });
    expect(inbox.getAttribute("aria-current")).toBe("true");
    fireEvent.click(inbox);
    fireEvent.click(screen.getByRole("button", { name: "Spam" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Sent" }).getAttribute("href")).toBe("/sent");
  });
});

describe("<ListGroup>", () => {
  it("names its rows", () => {
    render(
      <List>
        <ListGroup label="Team">
          <ListItem>Ada</ListItem>
        </ListGroup>
      </List>,
    );
    expect(screen.getByRole("list", { name: "Team" }).children).toHaveLength(1);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("opens and closes", () => {
    const onOpenChange = vi.fn();
    render(
      <List>
        <ListGroup label="Team" collapsible defaultOpen={false} onOpenChange={onOpenChange}>
          <ListItem>Ada</ListItem>
        </ListGroup>
      </List>,
    );
    const heading = screen.getByRole("button", { name: "Team" });
    expect(heading.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("list", { name: "Team" })).toBeNull();
    fireEvent.click(heading);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("list", { name: "Team" })).toBeTruthy();
  });
});
