import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { ErrorPage } from "./error-page";

afterEach(cleanup);

it("<ErrorPage> has a text for every code, and takes your own", () => {
  const { container, rerender } = render(
    <ErrorPage>
      <a href="/">Home</a>
    </ErrorPage>,
  );
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("We can't find this page");
  expect(screen.getByText("404")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
  rerender(
    <ErrorPage code="500" title="Oops" headingLevel={2} media={false} hideCode reference="Error 12" />,
  );
  expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Oops");
  expect(screen.queryByText("500")).toBeNull();
  expect(container.querySelector("svg")).toBeNull();
  expect(screen.getByText("Error 12")).toBeTruthy();
});
