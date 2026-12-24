import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Image } from "./image";

afterEach(cleanup);

describe("<Image>", () => {
  it("keeps its place while loading", () => {
    const onStatusChange = vi.fn();
    const { container } = render(
      <Image src="/a.jpg" alt="A lake" ratio="16:9" caption="Lake" onStatusChange={onStatusChange} />,
    );
    const root = screen.getByRole("figure");
    expect(root.getAttribute("data-status")).toBe("loading");
    expect(container.querySelector<HTMLElement>(".nexa-image__frame")!.style.aspectRatio).toBe("16 / 9");
    const image = screen.getByRole<HTMLImageElement>("img", { name: "A lake" });
    expect(image.getAttribute("loading")).toBe("lazy");
    fireEvent.load(image);
    expect(root.getAttribute("data-status")).toBe("loaded");
    expect(onStatusChange).toHaveBeenCalledWith("loaded");
  });

  it("has an answer when it fails, and starts over with another picture", () => {
    const { container, rerender } = render(<Image src="/a.jpg" alt="A lake" />);
    fireEvent.error(container.querySelector("img")!);
    expect(screen.getByText("This picture could not be loaded")).toBeTruthy();
    rerender(<Image src="/b.jpg" alt="A lake" />);
    expect(container.firstElementChild?.getAttribute("data-status")).toBe("loading");
    expect(screen.queryByText("This picture could not be loaded")).toBeNull();
  });

  it("has one for the dark theme", () => {
    const { container } = render(<Image src="/light.png" darkSrc="/dark.png" alt="" />);
    const images = [...container.querySelectorAll("img")];
    expect(images.map((image) => image.className)).toEqual([
      "nexa-image__img nexa-image__img--light",
      "nexa-image__img nexa-image__img--dark",
    ]);
  });
});
