import {
  STEPPER_LABEL_POSITIONS,
  STEPPER_ORIENTATIONS,
  STEPPER_SIZES,
  STEPPER_VARIANTS,
} from "@nexa-ui/core";
import { Step, Stepper, StepperList, StepperNext, StepperPrevious } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(STEPPER_VARIANTS, "solid"),
    size: oneOf(STEPPER_SIZES, "md"),
    orientation: oneOf(STEPPER_ORIENTATIONS, "horizontal"),
    labelPosition: oneOf(STEPPER_LABEL_POSITIONS, "end"),
    clickable: bool(),
    linear: bool(true),
  },
  render: (props) => (
    <Stepper defaultValue={1} {...props}>
      <StepperList aria-label="Checkout">
        <Step label="Address" description="Where to send it" />
        <Step label="Payment" description="Card or invoice" />
        <Step label="Review" description="Check your order" />
      </StepperList>
      <div className="demo-row" style={{ marginTop: "1.5rem" }}>
        <StepperPrevious>Back</StepperPrevious>
        <StepperNext>Next</StepperNext>
      </div>
    </Stepper>
  ),
  react: (a) => `<Stepper defaultValue={1}${a}>
  <StepperList aria-label="Checkout">
    <Step label="Address" description="Where to send it" />
    <Step label="Payment" description="Card or invoice" />
    <Step label="Review" description="Check your order" />
  </StepperList>
  <StepperPrevious>Back</StepperPrevious>
  <StepperNext>Next</StepperNext>
</Stepper>`,
  angular: (a) => `<nexa-stepper [(value)]="step"${a}>
  <ol nexaStepperList aria-label="Checkout">
    <li nexaStep label="Address" description="Where to send it"></li>
    <li nexaStep label="Payment" description="Card or invoice"></li>
    <li nexaStep label="Review" description="Check your order"></li>
  </ol>
  <button nexaButton nexaStepperPrevious variant="secondary">Back</button>
  <button nexaButton nexaStepperNext>Next</button>
</nexa-stepper>`,
} satisfies PlaygroundSpec;
