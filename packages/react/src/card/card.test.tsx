import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardTitle,
} from "./card";

afterEach(cleanup);

describe("<Card>", () => {
  it("renders its parts", () => {
    const { container } = render(
      <Card variant="elevated" className="mine">
        <CardMedia ratio="16 / 9">
          <img src="a.jpg" alt="Lisbon" />
        </CardMedia>
        <CardHeader start={<i data-testid="start" />} action={<button>Edit</button>}>
          <CardTitle level={2}>Lisbon</CardTitle>
          <CardDescription>3 nights</CardDescription>
        </CardHeader>
        <CardBody>Text</CardBody>
        <CardFooter align="end">Foot</CardFooter>
      </Card>,
    );
    const card = container.firstElementChild!;
    expect(card.className).toBe("nexa-card nexa-card--elevated nexa-card--md nexa-card--vertical mine");
    expect(screen.getByRole("heading", { level: 2, name: "Lisbon" })).toBeTruthy();
    expect(screen.getByTestId("start").parentElement?.className).toBe("nexa-card__start");
    expect(screen.getByRole("button", { name: "Edit" }).parentElement?.className).toBe("nexa-card__action");
    expect(container.querySelector(".nexa-card__footer--end")?.textContent).toBe("Foot");
  });

  it("can be your own element", () => {
    render(
      <Card asChild selected>
        <article>Text</article>
      </Card>,
    );
    expect(screen.getByRole("article").className).toContain("nexa-card--selected");
  });
});

describe("<CardLink>", () => {
  it("is a link with href and a button without", () => {
    const onClick = vi.fn();
    render(
      <>
        <CardLink href="/lisbon">Lisbon</CardLink>
        <CardLink aria-pressed onClick={onClick}>
          Basic
        </CardLink>
        <CardLink asChild>
          <a href="/own">Own</a>
        </CardLink>
      </>,
    );
    expect(screen.getByRole("link", { name: "Lisbon" }).getAttribute("href")).toBe("/lisbon");
    const button = screen.getByRole("button", { name: "Basic", pressed: true });
    expect(button.getAttribute("type")).toBe("button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Own" }).className).toBe("nexa-card__link");
  });
});
