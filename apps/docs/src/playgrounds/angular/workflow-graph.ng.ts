import { Component } from "@angular/core";
import { NexaWorkflowGraph } from "@nexa-ui/angular";
import type { WorkflowStepInput } from "@nexa-ui/core";
import { Play } from "../play.ng";

@Component({
  selector: "play-workflow-graph",
  imports: [NexaWorkflowGraph],
  template: `<nexa-workflow-graph
    label="Release"
    [steps]="steps"
    [orientation]="args().orientation"
    [lines]="args().lines"
    [stepWidth]="args().stepWidth"
    [bordered]="args().bordered"
  />`,
})
export default class PlayWorkflowGraph extends Play {
  readonly steps: WorkflowStepInput[] = [
    { id: "build", label: "Build", meta: "1m 12s", status: "success" },
    { id: "unit", label: "Unit tests", meta: "48s", status: "success", after: ["build"] },
    { id: "browser", label: "Browser tests", status: "running", after: ["build"] },
    { id: "deploy", label: "Deploy", status: "waiting", after: ["unit", "browser"] },
  ];
}
