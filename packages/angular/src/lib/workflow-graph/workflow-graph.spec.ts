import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import type { WorkflowStepInput } from "@nexa-ui/core";
import { NexaWorkflowGraph } from "./workflow-graph";

@Component({
  imports: [NexaWorkflowGraph],
  template: `<nexa-workflow-graph
    label="Release"
    [steps]="steps"
    [pressable]="pressable()"
    selectedId="build"
    (stepSelect)="picked = $event"
  />`,
})
class Host {
  readonly pressable = signal(false);
  readonly steps: WorkflowStepInput[] = [
    { id: "build", label: "Build", status: "success", meta: "2m" },
    { id: "test", label: "Test", after: ["build"], status: "running" },
    { id: "deploy", label: "Deploy", after: [{ id: "test", label: "Passed" }] },
    { id: "docs", label: "Docs" },
  ];
  picked: WorkflowStepInput | undefined;
}

function setup(pressable = false) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.pressable.set(pressable);
  document.body.append(fixture.nativeElement);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  return { fixture, root, all: (selector: string) => [...root.querySelectorAll<HTMLElement>(selector)] };
}

describe("NexaWorkflowGraph", () => {
  it("is a list of steps, with the status and what comes before", () => {
    const { root, all } = setup();
    expect(root.querySelector("ol")?.getAttribute("aria-label")).toBe("Release");
    const texts = all("li").map((one) => one.textContent!.replace(/\s+/g, " ").trim());
    expect(texts[0]).toContain("Build");
    expect(texts[0]).toContain("2m");
    expect(texts.find((one) => one.startsWith("Test"))).toContain("Running, after Build");
    expect(all("button")).toHaveLength(0);
    expect(root.querySelector(".nexa-workflow__line-label")?.textContent).toBe("Passed");
  });

  it("has buttons that you can walk through", () => {
    const { fixture, root } = setup(true);
    const step = (id: string) => root.querySelector<HTMLElement>(`[data-step="${id}"]`)!;
    expect(step("build").getAttribute("aria-current")).toBe("true");
    step("build").focus();
    step("build").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    expect(document.activeElement).toBe(step("test"));
    step("test").click();
    expect(fixture.componentInstance.picked?.id).toBe("test");
  });

  it("lights up the way through a step", () => {
    const { fixture, all } = setup();
    all("li")
      .find((one) => one.textContent!.trim().startsWith("Test"))!
      .dispatchEvent(new Event("pointerenter"));
    fixture.detectChanges();
    expect(all(".nexa-workflow__line--active").length).toBeGreaterThan(0);
    const dimmed = all("[class*='step--dimmed']");
    expect(dimmed).toHaveLength(1);
    expect(dimmed[0]!.textContent).toContain("Docs");
  });
});
