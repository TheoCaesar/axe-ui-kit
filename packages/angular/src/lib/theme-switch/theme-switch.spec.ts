import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { NexaThemeSwitch, injectTheme } from "./theme-switch";

@Component({
  imports: [NexaThemeSwitch],
  template: `<nexa-theme-switch (modeChange)="mode = $event" />
    <nexa-theme-switch variant="toggle" size="sm" />
    <div #part id="part"></div>
    <nexa-theme-switch
      variant="toggle"
      defaultMode="dark"
      [target]="part"
      [storageKey]="null"
      [includeSystem]="false"
      [labels]="{ group: 'Part' }"
    />`,
})
class Host {
  readonly theme = injectTheme();
  mode = "";
}

it("NexaThemeSwitch sets the theme, remembers it and agrees with the others", async () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const [toggle, part] = root.querySelectorAll("button");
  const theme = (element: Element | null) => element!.getAttribute("data-nexa-theme");
  expect(root.querySelector<HTMLInputElement>("input[value=system]")!.checked).toBe(true);
  root.querySelector<HTMLInputElement>("input[value=dark]")!.click();
  await fixture.whenStable();
  expect(theme(document.documentElement)).toBe("dark");
  expect(localStorage.getItem("nexa-theme")).toBe("dark");
  expect(fixture.componentInstance.mode).toBe("dark");
  expect(fixture.componentInstance.theme.theme()).toBe("dark");
  expect(toggle!.getAttribute("aria-label")).toBe("Theme: Dark");
  expect(part!.getAttribute("aria-label")).toBe("Part: Dark");
  part!.click();
  await fixture.whenStable();
  expect(theme(root.querySelector("#part"))).toBe("light");
  expect(theme(document.documentElement)).toBe("dark");
  fixture.destroy();
  localStorage.clear();
  document.documentElement.removeAttribute("data-nexa-theme");
  vi.unstubAllGlobals();
});
