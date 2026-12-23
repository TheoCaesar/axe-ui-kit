import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NEXA_STAT } from "./stat";

@Component({
  imports: [NEXA_STAT],
  template: `
    <nexa-stat-group variant="cards">
      <nexa-stat
        label="Costs"
        [value]="12480"
        unit="EUR"
        [change]="-12.5"
        goodWhen="down"
        helpText="since May"
        locale="en-US"
        [loading]="loading()"
      >
        <i nexaStatIcon></i><b nexaStatChart></b>
      </nexa-stat>
    </nexa-stat-group>
  `,
})
class Host {
  readonly loading = signal(false);
}

describe("NexaStat", () => {
  it("shows the number and the change, or a placeholder", () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const text = (part: string) =>
      root.querySelector(`.nexa-stat__${part}`)?.textContent?.replace(/\s+/g, " ").trim();
    const stat = root.querySelector("nexa-stat")!;
    expect(stat.getAttribute("aria-labelledby")).toBe(root.querySelector(".nexa-stat__label")?.id);
    expect(text("label")).toBe("Costs");
    expect(root.querySelector(".nexa-stat__value")?.textContent).toContain("12,480");
    expect(text("value")).toBe("12,480 EUR");
    expect(text("unit")).toBe("EUR");
    expect(text("change")).toBe("Down 12.5%");
    expect(root.querySelector(".nexa-stat__change--good")).not.toBeNull();
    expect(text("help")).toBe("since May");
    expect(root.querySelector(".nexa-stat__icon i")).not.toBeNull();
    expect(root.querySelector(".nexa-stat__chart b")).not.toBeNull();
    expect(root.querySelector(".nexa-stat-group--cards")).not.toBeNull();

    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    expect(stat.getAttribute("aria-busy")).toBe("true");
    expect(text("value")).toBe("Loading");
    expect(root.querySelector(".nexa-stat__change")).toBeNull();
  });
});
