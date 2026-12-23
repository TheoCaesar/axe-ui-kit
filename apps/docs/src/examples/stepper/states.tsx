import { Step, Stepper, StepperList } from "@nexa-ui/react";

export default function States() {
  return (
    <Stepper defaultValue={2} orientation="vertical">
      <StepperList aria-label="Release">
        <Step label="Build" />
        <Step label="Test" error description="2 tests failed" />
        <Step label="Deploy" loading />
        <Step label="Announce" optional />
      </StepperList>
    </Stepper>
  );
}
