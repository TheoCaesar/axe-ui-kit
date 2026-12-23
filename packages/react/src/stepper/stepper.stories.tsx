import {
  STEPPER_LABEL_POSITIONS,
  STEPPER_ORIENTATIONS,
  STEPPER_SIZES,
  STEPPER_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../input/input";
import {
  Step,
  Stepper,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  type StepperProps,
} from "./stepper";

const Buttons = () => (
  <div style={{ display: "flex", gap: "0.5rem", marginTop: "1.5rem" }}>
    <StepperPrevious>Back</StepperPrevious>
    <StepperNext>Next</StepperNext>
  </div>
);

const meta = {
  title: "Components/Stepper",
  component: Stepper,
  args: {
    orientation: "horizontal",
    variant: "solid",
    size: "md",
    labelPosition: "end",
    clickable: false,
    linear: true,
    defaultValue: 1,
  },
  argTypes: {
    orientation: { control: "inline-radio", options: STEPPER_ORIENTATIONS },
    variant: { control: "inline-radio", options: STEPPER_VARIANTS },
    size: { control: "inline-radio", options: STEPPER_SIZES },
    labelPosition: { control: "inline-radio", options: STEPPER_LABEL_POSITIONS },
  },
  render: (args) => (
    <div style={{ width: "min(44rem, 90vw)" }}>
      <Stepper {...args}>
        <StepperList aria-label="Checkout">
          <Step label="Address" description="Where to send it" />
          <Step label="Payment" description="Card or invoice" />
          <Step label="Review" description="Check your order" />
        </StepperList>
        <Buttons />
      </Stepper>
    </div>
  ),
} satisfies Meta<StepperProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Solid: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Dot: Story = { args: { variant: "dot" } };
export const LabelBelow: Story = { args: { labelPosition: "bottom" } };
export const DotLabelBelow: Story = { args: { labelPosition: "bottom", variant: "dot" } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const VerticalDot: Story = { args: { orientation: "vertical", variant: "dot" } };
export const Clickable: Story = { args: { clickable: true, linear: false } };

export const Sizes: Story = {
  render: () => (
    <div style={{ width: "min(40rem, 90vw)", display: "grid", gap: "2rem" }}>
      {STEPPER_SIZES.map((size) => (
        <Stepper key={size} size={size} defaultValue={1}>
          <StepperList aria-label={`Size ${size}`}>
            <Step label="Address" />
            <Step label="Payment" />
            <Step label="Review" />
          </StepperList>
        </Stepper>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ width: "min(48rem, 90vw)" }}>
      <Stepper defaultValue={2}>
        <StepperList aria-label="Release">
          <Step label="Build" />
          <Step label="Test" error description="2 tests failed" />
          <Step label="Deploy" loading />
          <Step label="Announce" optional />
          <Step label="Archive" disabled icon="★" />
        </StepperList>
      </Stepper>
    </div>
  ),
};

/** Type something, go on and come back: the text is still there. */
export const WithPanels: Story = {
  render: () => (
    <div style={{ width: "min(40rem, 90vw)" }}>
      <Stepper clickable>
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
        <Buttons />
      </Stepper>
    </div>
  ),
};

export const VerticalWithContent: Story = {
  render: () => (
    <div style={{ width: "min(28rem, 90vw)" }}>
      <Stepper orientation="vertical">
        <StepperList aria-label="Setup">
          <Step label="Install" description="One command">
            Run the installer and wait for it to finish.
            <Buttons />
          </Step>
          <Step label="Connect">
            Enter the address of your server.
            <Buttons />
          </Step>
          <Step label="Finish">
            Check that everything works.
            <Buttons />
          </Step>
        </StepperList>
        <StepperPanel step="complete">Everything is set up.</StepperPanel>
      </Stepper>
    </div>
  ),
};
