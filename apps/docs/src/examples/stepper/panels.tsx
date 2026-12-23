import {
  Input,
  Step,
  Stepper,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
} from "@nexa-ui/react";

export default function Panels() {
  return (
    <Stepper clickable className="demo-stack">
      <StepperList aria-label="Sign up">
        <Step label="Account" />
        <Step label="Profile" />
      </StepperList>
      <StepperPanel step={0}>
        <Input label="Email" type="email" />
      </StepperPanel>
      <StepperPanel step={1}>
        <Input label="Display name" />
      </StepperPanel>
      <StepperPanel step="complete">All done, welcome!</StepperPanel>
      <div className="demo-row">
        <StepperPrevious>Back</StepperPrevious>
        <StepperNext>Next</StepperNext>
      </div>
    </Stepper>
  );
}
