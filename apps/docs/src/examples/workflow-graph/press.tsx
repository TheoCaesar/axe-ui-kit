import type { WorkflowStepInput } from "@nexa-ui/core";
import { WorkflowGraph } from "@nexa-ui/react";
import { useState } from "react";

const steps: WorkflowStepInput[] = [
  { id: "build", label: "Build", meta: "1m 12s", status: "success" },
  { id: "unit", label: "Unit tests", meta: "48s", status: "success", after: ["build"] },
  { id: "browser", label: "Browser tests", status: "running", after: ["build"] },
  { id: "deploy", label: "Deploy", status: "waiting", after: ["unit", "browser"] },
];

export default function Press() {
  const [step, setStep] = useState(steps[0]);
  return (
    <>
      <WorkflowGraph label="Release" steps={steps} selectedId={step?.id} onStepSelect={setStep} />
      <p>You picked {step?.label}.</p>
    </>
  );
}
