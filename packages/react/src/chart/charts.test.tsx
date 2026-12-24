import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ActivityGauge,
  AreaChart,
  BarChart,
  BoxPlot,
  BubbleChart,
  BulletChart,
  CandlestickChart,
  ColumnChart,
  DonutChart,
  Gauge,
  Heatmap,
  LineChart,
  PieChart,
  RadarChart,
  ScatterChart,
  WaterfallChart,
} from "./charts";
import * as samples from "./chart-samples";

afterEach(cleanup);

const data = [
  { month: "Jan", revenue: 4200, costs: 2900 },
  { month: "Feb", revenue: 3800, costs: 3100 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];
const line = <LineChart label="Money" data={data} x="month" series={series} locale="en-US" />;
const plot = () => screen.getByRole("application");

describe("every chart", () => {
  it.each([
    ["LineChart", line],
    ["AreaChart", <AreaChart label="Money" data={data} x="month" series={series} />],
    ["BarChart", <BarChart label="Money" data={data} x="month" series={series} />],
    ["ColumnChart", <ColumnChart label="Money" data={data} x="month" series={series} />],
    ["PieChart", <PieChart label="Money" data={samples.traffic} />],
    ["DonutChart", <DonutChart label="Money" data={samples.traffic} centerValue="11K" />],
    ["Gauge", <Gauge label="Money" value={72} ranges={samples.scoreRanges} />],
    ["ActivityGauge", <ActivityGauge label="Money" data={samples.activity} />],
    ["RadarChart", <RadarChart label="Money" data={samples.skills} x="skill" series={samples.skillSeries} />],
    ["ScatterChart", <ScatterChart label="Money" data={samples.homes} groups={samples.homeGroups} />],
    ["BubbleChart", <BubbleChart label="Money" data={samples.companies} />],
    ["Heatmap", <Heatmap label="Money" data={samples.busyHours} />],
    ["WaterfallChart", <WaterfallChart label="Money" data={samples.profitSteps} />],
    ["CandlestickChart", <CandlestickChart label="Money" data={samples.prices} showVolume />],
    ["BulletChart", <BulletChart label="Money" data={samples.goals} />],
    ["BoxPlot", <BoxPlot label="Money" data={samples.responseTimes} />],
  ])("%s draws, has a name, a table and details", (_, chart) => {
    const { container } = render(chart);
    expect(screen.getByRole("figure", { name: "Money" })).toBeTruthy();
    expect(container.querySelectorAll(".nexa-chart__svg path").length).toBeGreaterThan(1);
    expect(screen.getByRole("table", { name: "Money" }).querySelectorAll("tbody tr").length).toBeGreaterThan(
      0,
    );
    fireEvent.keyDown(plot(), { key: "Home" });
    expect(container.querySelector(".nexa-chart__tooltip")?.textContent).toBeTruthy();
    expect(container.querySelector("[aria-live]")?.textContent).toBeTruthy();
  });
});

describe("details", () => {
  it("follow the keyboard, and close with Escape", () => {
    const onActiveChange = vi.fn();
    const onPointSelect = vi.fn();
    const { container } = render(
      <LineChart {...line.props} onActiveChange={onActiveChange} onPointSelect={onPointSelect} />,
    );
    fireEvent.focus(plot());
    expect(container.querySelector("[aria-live]")?.textContent).toBe("Jan: Revenue 4,200, Costs 2,900");
    fireEvent.keyDown(plot(), { key: "ArrowRight" });
    expect(container.querySelector(".nexa-chart__tooltip-title")?.textContent).toBe("Feb");
    expect(onActiveChange).toHaveBeenLastCalledWith(expect.objectContaining({ title: "Feb", data: data[1] }));
    fireEvent.keyDown(plot(), { key: "Enter" });
    expect(onPointSelect).toHaveBeenCalledWith(expect.objectContaining({ index: 1 }));
    fireEvent.keyDown(plot(), { key: "Escape" });
    expect(container.querySelector(".nexa-chart__tooltip")).toBeNull();
    expect(onActiveChange).toHaveBeenLastCalledWith(null);
  });

  it("can have your own content, or be off", () => {
    const { container, rerender } = render(
      <LineChart {...line.props} renderTooltip={(point) => <b>Month: {point.title}</b>} />,
    );
    fireEvent.focus(plot());
    expect(container.querySelector(".nexa-chart__tooltip")?.innerHTML).toBe("<b>Month: Jan</b>");
    rerender(<LineChart {...line.props} tooltip={false} />);
    expect(container.querySelector(".nexa-chart__tooltip")).toBeNull();
  });
});

describe("legend, patterns and table", () => {
  it("hides and shows a series", () => {
    const { container } = render(line);
    const lines = () => container.querySelectorAll(".nexa-chart__plot .nexa-chart__line").length;
    expect(lines()).toBe(2);
    const button = screen.getByRole("button", { name: "Costs" });
    fireEvent.pointerEnter(button);
    expect(container.querySelectorAll(".nexa-chart__dim").length).toBeGreaterThan(0);
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(lines()).toBe(1);
    fireEvent.click(button);
    expect(lines()).toBe(2);
  });

  it("fills with patterns of its own", () => {
    const { container } = render(
      <>
        <PieChart label="A" data={samples.traffic} patterns />
        <PieChart label="B" data={samples.traffic} patterns />
      </>,
    );
    const ids = [...container.querySelectorAll("pattern")].map((one) => one.id);
    expect(new Set(ids).size).toBe(ids.length);
    const slice = container.querySelector<SVGPathElement>(".nexa-chart__slice")!;
    const id = /#([^)"]+)/.exec(slice.getAttribute("style")!)![1]!;
    expect(ids).toContain(id);
  });

  it("changes into a table", () => {
    render(<LineChart {...line.props} tableButton />);
    fireEvent.click(screen.getByRole("button", { name: "Show as table" }));
    expect(screen.queryByRole("application")).toBeNull();
    expect(screen.getByRole("cell", { name: "4,200" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Show as chart" }));
    fireEvent.focus(plot());
    expect(screen.getByRole("application")).toBeTruthy();
  });

  it("says so when there is no data", () => {
    const { container } = render(<LineChart label="Money" data={[]} x="month" series={series} />);
    expect(container.querySelector(".nexa-chart__empty")?.textContent).toBe("No data");
    expect(screen.queryByRole("application")).toBeNull();
  });
});

describe("colours", () => {
  const colorOf = (container: HTMLElement, key: string) =>
    container
      .querySelector<SVGElement>(`.nexa-chart__plot .nexa-chart__line[data-swatch="${key}"]`)!
      .style.getPropertyValue("--_c");
  const item = (name: string) => screen.getByRole("menuitem", { name });

  it("take a list for the whole chart", () => {
    const { container } = render(<LineChart {...line.props} colors={[4, "success"]} />);
    expect(colorOf(container, "revenue")).toBe("var(--nexa-color-chart-4)");
    expect(colorOf(container, "costs")).toBe("var(--nexa-color-success)");
  });

  it("can be changed from the legend, and changed back", () => {
    const onChange = vi.fn();
    const { container } = render(<LineChart {...line.props} colorMenu onPickedColorsChange={onChange} />);
    const legend = screen.getByRole("button", { name: "Costs" });
    legend.focus();
    fireEvent.click(legend);
    expect(screen.queryByRole("menuitem", { name: "Original colour" })).toBeNull();
    fireEvent.click(item("Change colour"));
    const area = screen.getByRole("dialog", { name: "Costs" }).querySelector(".nexa-color-panel__area")!;
    fireEvent.keyDown(area.querySelector("[tabindex]") ?? area, { key: "ArrowUp" });
    // The chart shows it at once. The app hears about it when you are done.
    const chosen = /#[\da-f]{6}/.exec(colorOf(container, "costs"))![0];
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ costs: chosen });
    expect(document.activeElement).toBe(legend);

    fireEvent.click(legend);
    fireEvent.click(item("Original colour"));
    expect(onChange).toHaveBeenLastCalledWith({});
    expect(colorOf(container, "costs")).toBe("var(--nexa-color-chart-2)");
  });

  it("can still be hidden, from the menu", () => {
    const { container } = render(<LineChart {...line.props} colorMenu />);
    fireEvent.click(screen.getByRole("button", { name: "Costs" }));
    fireEvent.click(item("Hide"));
    expect(container.querySelectorAll(".nexa-chart__plot .nexa-chart__line")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Costs, hidden" }));
    fireEvent.click(item("Show"));
    expect(container.querySelectorAll(".nexa-chart__plot .nexa-chart__line")).toHaveLength(2);
  });

  it("start with what you saved, and all go back at once", () => {
    const onChange = vi.fn();
    render(
      <LineChart
        {...line.props}
        colorMenu="right-click"
        defaultPickedColors={{ costs: "#0f766e" }}
        onPickedColorsChange={onChange}
      />,
    );
    // The legend still hides and shows.
    expect(screen.getByRole("button", { name: "Costs" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.contextMenu(plot(), { button: 2 });
    expect(screen.getAllByRole("menuitem").map((one) => one.textContent)).toEqual([
      "Revenue",
      "Costs",
      "All original colours",
    ]);
    fireEvent.click(item("All original colours"));
    expect(onChange).toHaveBeenCalledWith({});
  });

  it("stay as they are without the option", () => {
    render(line);
    fireEvent.contextMenu(plot(), { button: 2 });
    fireEvent.click(screen.getByRole("button", { name: "Costs" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
