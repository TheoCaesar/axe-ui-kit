import { Component } from "@angular/core";
import { NexaWorkflowGraph } from "@nexa-ui/angular";
import type { WorkflowStepInput } from "@nexa-ui/core";

@Component({
  selector: "demo-workflow-graph-approval",
  imports: [NexaWorkflowGraph],
  template: `<nexa-workflow-graph label="Expenses" [steps]="steps" [stepWidth]="160" />`,
})
export default class Approval {
  readonly steps: WorkflowStepInput[] = [
    { id: "form", label: "Fill in", status: "success", after: [{ id: "manager", label: "Changes" }] },
    { id: "manager", label: "Manager", status: "running", after: ["form"] },
    { id: "finance", label: "Finance", after: [{ id: "manager", label: "Above €500" }] },
    { id: "paid", label: "Paid", after: [{ id: "manager", label: "Up to €500" }, "finance"] },
  ];
}
