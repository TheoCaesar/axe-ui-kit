import { WORKFLOW_LINES, WORKFLOW_ORIENTATIONS, type WorkflowStepInput } from "@nexa-ui/core";
import { WorkflowGraph } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const steps: WorkflowStepInput[] = [
  { id: "build", label: "Build", meta: "1m 12s", status: "success" },
  { id: "unit", label: "Unit tests", meta: "48s", status: "success", after: ["build"] },
  { id: "browser", label: "Browser tests", status: "running", after: ["build"] },
  { id: "deploy", label: "Deploy", status: "waiting", after: ["unit", "browser"] },
];

export default {
  controls: {
    orientation: oneOf(WORKFLOW_ORIENTATIONS, "horizontal"),
    lines: oneOf(WORKFLOW_LINES, "curved"),
    stepWidth: number(180, 120, 280, 10),
    bordered: bool(),
  },
  always: ["stepWidth"],
  wide: true,
  render: (props) => <WorkflowGraph label="Release" steps={steps} {...props} />,
  react: (a) => `<WorkflowGraph label="Release" steps={steps}${a} />`,
  angular: (a) => `<nexa-workflow-graph label="Release" [steps]="steps"${a} />`,
} satisfies PlaygroundSpec;
