import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { NexaColorPanel, NexaColorPicker } from "./color-picker";

@Component({
  imports: [NexaColorPicker, ReactiveFormsModule],
  template: `
    <nexa-color-picker
      label="Brand"
      alpha
      [swatches]="swatches"
      [swatchesOnly]="only()"
      [formControl]="color"
    />
  `,
})
class Host {
  readonly color = new FormControl<string | null>("#ff0000");
  readonly only = signal(false);
  readonly swatches = [{ color: "#0000ff", label: "Blue" }];
}

@Component({
  imports: [NexaColorPanel],
  template: `<nexa-color-panel format="rgb" [swatches]="['#fff', '#f00']" [(value)]="color" />`,
})
class PanelHost {
  readonly color = signal<string | null>("#FFFFFF");
}

describe("NexaColorPicker", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("types and picks a colour", async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const { color, only } = fixture.componentInstance;
    const field = document.querySelector<HTMLInputElement>(".nexa-input__native")!;
    const act = async (run: () => void) => {
      run();
      await fixture.whenStable();
    };
    const type = async (value: string) => {
      await act(() => {
        field.focus();
        field.value = value;
        field.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await act(() => field.blur());
    };
    const slide = (name: string, value: string) =>
      act(() => {
        const bar = document.querySelector<HTMLInputElement>(`[aria-label="${name}"]`)!;
        bar.value = value;
        bar.dispatchEvent(new Event("input", { bubbles: true }));
      });

    await type("rgb(0 255 0)");
    expect(color.value).toBe("#00ff00");
    await type("blurple");
    expect(field.value).toBe("#00ff00");
    await act(() => document.querySelector<HTMLElement>(".nexa-color-picker__trigger")!.click());
    const thumb = document.activeElement!;
    expect(thumb.getAttribute("aria-valuetext")).toBe("Saturation 100%, brightness 100%");
    for (let i = 0; i < 10; i++)
      await act(() => thumb.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown", bubbles: true })));
    expect(field.value).toBe("#000000");
    // Black has no hue of its own, but the bar stays where it was.
    expect(document.querySelector<HTMLInputElement>("[aria-label=Hue]")!.value).toBe("120");
    await slide("Opacity", "50");
    expect(color.value).toBe("#00000080");
    only.set(true);
    await fixture.whenStable();
    await act(() => document.querySelector<HTMLElement>("[aria-label=Blue]")!.click());
    expect(color.value).toBe("#0000ff");
    expect(document.querySelector("[role=dialog]")).toBeNull();
  });

  it("has a panel to use on its own", async () => {
    const fixture = TestBed.createComponent(PanelHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const swatches = [...root.querySelectorAll<HTMLElement>(".nexa-color-panel__swatch")];
    const pressed = () => swatches.map((swatch) => swatch.getAttribute("aria-pressed"));
    expect(pressed()).toEqual(["true", "false"]);
    swatches[1]!.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.color()).toBe("rgb(255 0 0)");
    expect(pressed()).toEqual(["false", "true"]);
    const panel = root.querySelector<HTMLElement>("nexa-color-panel")!;
    expect(panel.style.getPropertyValue("--nexa-color-x")).toBe("100%");
  });
});
