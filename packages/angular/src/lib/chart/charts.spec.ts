import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { ChartColorMenu, ChartPickedColors, ChartPointInfo } from "@nexa-ui/core";
import { NexaChartTooltip } from "./chart-view";
import {
  NexaActivityGauge,
  NexaAreaChart,
  NexaBarChart,
  NexaBoxPlot,
  NexaBubbleChart,
  NexaBulletChart,
  NexaCandlestickChart,
  NexaColumnChart,
  NexaDonutChart,
  NexaGauge,
  NexaHeatmap,
  NexaLineChart,
  NexaPieChart,
  NexaRadarChart,
  NexaScatterChart,
  NexaWaterfallChart,
} from "./charts";
import * as samples from "./chart-samples";

const data = [
  { month: "Jan", revenue: 4200, costs: 2900 },
  { month: "Feb", revenue: 3800, costs: 3100 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];

@Component({
  imports: [
    NexaActivityGauge,
    NexaAreaChart,
    NexaBarChart,
    NexaBoxPlot,
    NexaBubbleChart,
    NexaBulletChart,
    NexaCandlestickChart,
    NexaColumnChart,
    NexaDonutChart,
    NexaGauge,
    NexaHeatmap,
    NexaLineChart,
    NexaPieChart,
    NexaRadarChart,
    NexaScatterChart,
    NexaWaterfallChart,
  ],
  template: `
    <nexa-line-chart label="Money" [data]="data" x="month" [series]="series" />
    <nexa-area-chart label="Money" [data]="data" x="month" [series]="series" />
    <nexa-bar-chart label="Money" [data]="data" x="month" [series]="series" />
    <nexa-column-chart label="Money" [data]="data" x="month" [series]="series" />
    <nexa-pie-chart label="Money" [data]="s.traffic" patterns />
    <nexa-donut-chart label="Money" [data]="s.traffic" centerValue="11K" patterns />
    <nexa-gauge label="Money" [value]="72" [ranges]="s.scoreRanges" />
    <nexa-activity-gauge label="Money" [data]="s.activity" />
    <nexa-radar-chart label="Money" [data]="s.skills" x="skill" [series]="s.skillSeries" />
    <nexa-scatter-chart label="Money" [data]="s.homes" [groups]="s.homeGroups" />
    <nexa-bubble-chart label="Money" [data]="s.companies" />
    <nexa-heatmap label="Money" [data]="s.busyHours" />
    <nexa-waterfall-chart label="Money" [data]="s.profitSteps" />
    <nexa-candlestick-chart label="Money" [data]="s.prices" showVolume />
    <nexa-bullet-chart label="Money" [data]="s.goals" />
    <nexa-box-plot label="Money" [data]="s.responseTimes" />
  `,
})
class AllCharts {
  readonly s = samples;
  readonly data = data;
  readonly series = series;
}

@Component({
  imports: [NexaLineChart, NexaChartTooltip],
  template: `
    <nexa-line-chart
      label="Money"
      locale="en-US"
      [data]="data()"
      x="month"
      [series]="series"
      tableButton
      (activeChange)="active = $event"
      (pointSelect)="selected = $event"
    >
      @if (own()) {
        <ng-template nexaChartTooltip let-point
          ><b>Month: {{ point.title }}</b></ng-template
        >
      }
    </nexa-line-chart>
  `,
})
class One {
  readonly data = signal<object[]>(data);
  readonly own = signal(false);
  readonly series = series;
  active: ChartPointInfo | null | undefined;
  selected: ChartPointInfo | undefined;
}

function setup() {
  const fixture = TestBed.createComponent(One);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const find = (selector: string) => root.querySelector<HTMLElement>(selector);
  const key = (name: string) => {
    find(".nexa-chart__plot")!.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
    fixture.detectChanges();
  };
  const press = (button: HTMLElement) => {
    button.click();
    fixture.detectChanges();
  };
  return { fixture, root, find, key, press, host: fixture.componentInstance };
}

describe("every chart", () => {
  it("draws, has a name, a table and details", () => {
    const fixture = TestBed.createComponent(AllCharts);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const figures = [...root.querySelectorAll<HTMLElement>("figure")];
    expect(figures).toHaveLength(16);
    for (const figure of figures) {
      const name = figure.closest("nexa-chart-view")!.parentElement!.tagName;
      expect(figure.getAttribute("aria-label")).toBe("Money");
      expect(figure.querySelectorAll(".nexa-chart__svg path").length, name).toBeGreaterThan(1);
      expect(figure.querySelectorAll("tbody tr").length, name).toBeGreaterThan(0);
      figure
        .querySelector(".nexa-chart__plot")!
        .dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
      fixture.detectChanges();
      expect(figure.querySelector(".nexa-chart__tooltip")?.textContent?.trim(), name).toBeTruthy();
    }
    const ids = [...root.querySelectorAll("pattern")].map((one) => one.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    const slice = root.querySelector(".nexa-chart__slice")!;
    expect(ids).toContain(/#([^)"]+)/.exec(slice.getAttribute("style")!)![1]!);
  });
});

describe("NexaLineChart", () => {
  it("has details that follow the keyboard, and close with Escape", () => {
    const { find, key, host } = setup();
    key("Home");
    expect(find("[aria-live]")?.textContent).toBe("Jan: Revenue 4,200, Costs 2,900");
    key("ArrowRight");
    expect(find(".nexa-chart__tooltip-title")?.textContent).toBe("Feb");
    expect(host.active?.data).toBe(data[1]);
    key("Enter");
    expect(host.selected?.index).toBe(1);
    key("Escape");
    expect(find(".nexa-chart__tooltip")).toBeNull();
    expect(host.active).toBeNull();
  });

  it("can have your own details", () => {
    const { fixture, find, key, host } = setup();
    host.own.set(true);
    fixture.detectChanges();
    key("Home");
    expect(find(".nexa-chart__tooltip b")?.textContent).toBe("Month: Jan");
  });

  it("hides and shows a series", () => {
    const { root, press } = setup();
    const lines = () => root.querySelectorAll(".nexa-chart__plot .nexa-chart__line").length;
    const button = [...root.querySelectorAll<HTMLElement>(".nexa-chart__legend-item")].find((one) =>
      one.textContent!.includes("Costs"),
    )!;
    expect(lines()).toBe(2);
    press(button);
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(lines()).toBe(1);
    press(button);
    expect(lines()).toBe(2);
  });

  it("changes into a table and back, and still listens", () => {
    const { find, key, press } = setup();
    press(find(".nexa-chart__table-button")!);
    expect(find(".nexa-chart__plot")).toBeNull();
    expect(find(".nexa-chart__table-scroll td")?.textContent).toBe("4,200");
    press(find(".nexa-chart__table-button")!);
    key("Home");
    expect(find(".nexa-chart__tooltip")).not.toBeNull();
  });

  it("says so when there is no data", () => {
    const { fixture, find, host } = setup();
    host.data.set([]);
    fixture.detectChanges();
    expect(find(".nexa-chart__empty")?.textContent).toBe("No data");
    expect(find(".nexa-chart__plot")?.hasAttribute("tabindex")).toBe(false);
  });
});

@Component({
  imports: [NexaLineChart],
  template: `<nexa-line-chart
    label="Money"
    [data]="data"
    x="month"
    [series]="series"
    [colors]="[4, 'success']"
    [colorMenu]="colorMenu()"
    [(pickedColors)]="picked"
  />`,
})
class Colored {
  readonly data = data;
  readonly series = series;
  readonly colorMenu = signal<ChartColorMenu>(true);
  readonly picked = signal<ChartPickedColors>({});
}

describe("colours", () => {
  function open() {
    const fixture = TestBed.createComponent(Colored);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const act = (run: () => void) => {
      run();
      fixture.detectChanges();
    };
    const byText = (selector: string, text: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].find((one) => one.textContent!.trim() === text)!;
    const legend = () => byText(".nexa-chart__legend-item", "Costs");
    const items = () =>
      [...document.querySelectorAll("[role=menuitem]")].map((one) => one.textContent!.trim());
    const color = () =>
      root
        .querySelector<SVGElement>('.nexa-chart__plot .nexa-chart__line[data-swatch="costs"]')!
        .style.getPropertyValue("--_c");
    return { fixture, root, act, byText, legend, items, color, host: fixture.componentInstance };
  }
  afterEach(() => TestBed.resetTestingModule());

  it("can be changed from the legend, and changed back", () => {
    const { act, byText, legend, items, color, host } = open();
    expect(color()).toBe("var(--nexa-color-success)");
    legend().focus();
    act(() => legend().click());
    expect(items()).toEqual(["Change colour", "Hide"]);
    act(() => byText("[role=menuitem]", "Change colour").click());
    const area = document.querySelector<HTMLElement>("[role=dialog] .nexa-color-panel__area")!;
    const handle = area.querySelector("[tabindex]") ?? area;
    act(() => handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true })));
    // The chart shows it at once. The app hears about it when you are done.
    const chosen = /#[\da-f]{6}/.exec(color())![0];
    expect(host.picked()).toEqual({});
    act(() => byText("[role=dialog] button", "Done").click());
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(host.picked()).toEqual({ costs: chosen });
    expect(document.activeElement).toBe(legend());
    act(() => legend().click());
    act(() => byText("[role=menuitem]", "Original colour").click());
    expect(host.picked()).toEqual({});
    expect(color()).toBe("var(--nexa-color-success)");
  });

  it("can still be hidden, from the menu", () => {
    const { root, act, byText, legend } = open();
    act(() => legend().click());
    act(() => byText("[role=menuitem]", "Hide").click());
    expect(root.querySelectorAll(".nexa-chart__plot .nexa-chart__line")).toHaveLength(1);
    expect(legend().getAttribute("aria-label")).toBe("Costs, hidden");
  });

  it("leaves the legend alone with right-click, and is off by default", () => {
    const { root, fixture, act, legend, items, host } = open();
    const press = () =>
      root
        .querySelector(".nexa-chart__plot")!
        .dispatchEvent(new MouseEvent("contextmenu", { button: 2, bubbles: true, cancelable: true }));
    host.colorMenu.set("right-click");
    host.picked.set({ costs: "#0f766e" });
    fixture.detectChanges();
    expect(legend().getAttribute("aria-pressed")).toBe("true");
    act(press);
    expect(items()).toEqual(["Revenue", "Costs", "All original colours"]);
    host.colorMenu.set(false);
    fixture.detectChanges();
    act(press);
    expect(items()).toEqual([]);
  });
});
