import type { WorkflowStepInput } from "@nexa-ui/core";
import { WorkflowGraph } from "@nexa-ui/react";

const steps: WorkflowStepInput[] = [
  { id: "form", label: "Fill in", status: "success", after: [{ id: "manager", label: "Changes" }] },
  { id: "manager", label: "Manager", status: "running", after: ["form"] },
  { id: "finance", label: "Finance", after: [{ id: "manager", label: "Above €500" }] },
  { id: "paid", label: "Paid", after: [{ id: "manager", label: "Up to €500" }, "finance"] },
];

export default function Approval() {
  return <WorkflowGraph label="Expenses" steps={steps} stepWidth={160} />;
}
