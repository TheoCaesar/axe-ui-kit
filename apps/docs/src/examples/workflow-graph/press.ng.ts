import { Component, signal } from "@angular/core";
import { NexaWorkflowGraph } from "@nexa-ui/angular";
import type { WorkflowStepInput } from "@nexa-ui/core";

@Component({
  selector: "demo-workflow-graph-press",
  imports: [NexaWorkflowGraph],
  template: `
    <nexa-workflow-graph
      label="Release"
      [steps]="steps"
      pressable
      [selectedId]="step()?.id"
      (stepSelect)="step.set($event)"
    />
    <p>You picked {{ step()?.label }}.</p>
  `,
})
export default class Press {
  readonly steps: WorkflowStepInput[] = [
    { id: "build", label: "Build", meta: "1m 12s", status: "success" },
    { id: "unit", label: "Unit tests", meta: "48s", status: "success", after: ["build"] },
    { id: "browser", label: "Browser tests", status: "running", after: ["build"] },
    { id: "deploy", label: "Deploy", status: "waiting", after: ["unit", "browser"] },
  ];
  readonly step = signal(this.steps[0]);
}
