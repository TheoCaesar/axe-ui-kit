import {
  STEPPER_LABEL_POSITIONS,
  STEPPER_ORIENTATIONS,
  STEPPER_SIZES,
  STEPPER_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NexaInput } from "../input/input";
import { NEXA_STEPPER } from "./stepper";

type Args = {
  orientation: (typeof STEPPER_ORIENTATIONS)[number];
  variant: (typeof STEPPER_VARIANTS)[number];
  size: (typeof STEPPER_SIZES)[number];
  labelPosition: (typeof STEPPER_LABEL_POSITIONS)[number];
  clickable: boolean;
  linear: boolean;
  value: number;
};

const imports = [...NEXA_STEPPER, NexaButton, NexaInput];
const buttons = `<div style="display: flex; gap: 0.5rem; margin-top: 1.5rem">
  <button nexaButton nexaStepperPrevious variant="secondary">Back</button>
  <button nexaButton nexaStepperNext>Next</button>
</div>`;

const meta: Meta<Args> = {
  title: "Components/Stepper",
  args: {
    orientation: "horizontal",
    variant: "solid",
    size: "md",
    labelPosition: "end",
    clickable: false,
    linear: true,
    value: 1,
  },
  argTypes: {
    orientation: { control: "inline-radio", options: STEPPER_ORIENTATIONS },
    variant: { control: "inline-radio", options: STEPPER_VARIANTS },
    size: { control: "inline-radio", options: STEPPER_SIZES },
    labelPosition: { control: "inline-radio", options: STEPPER_LABEL_POSITIONS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="width: min(44rem, 90vw)">
      <nexa-stepper [orientation]="orientation" [variant]="variant" [size]="size" [labelPosition]="labelPosition"
        [clickable]="clickable" [linear]="linear" [(value)]="value">
        <ol nexaStepperList aria-label="Checkout">
          <li nexaStep label="Address" description="Where to send it"></li>
          <li nexaStep label="Payment" description="Card or invoice"></li>
          <li nexaStep label="Review" description="Check your order"></li>
        </ol>
        ${buttons}
      </nexa-stepper>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Solid: Story = {};
export const Outline: Story = { args: { variant: "outline" } };
export const Dot: Story = { args: { variant: "dot" } };
export const LabelBelow: Story = { args: { labelPosition: "bottom" } };
export const DotLabelBelow: Story = { args: { labelPosition: "bottom", variant: "dot" } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const VerticalDot: Story = { args: { orientation: "vertical", variant: "dot" } };
export const Clickable: Story = { args: { clickable: true, linear: false } };

const small = (size: string) => `<nexa-stepper size="${size}" [value]="1">
  <ol nexaStepperList aria-label="Size ${size}">
    <li nexaStep label="Address"></li><li nexaStep label="Payment"></li><li nexaStep label="Review"></li>
  </ol>
</nexa-stepper>`;
export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(40rem, 90vw); display: grid; gap: 2rem">
      ${STEPPER_SIZES.map(small).join("")}
    </div>`,
  }),
};

export const States: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(48rem, 90vw)">
      <nexa-stepper [value]="2">
        <ol nexaStepperList aria-label="Release">
          <li nexaStep label="Build"></li>
          <li nexaStep label="Test" error description="2 tests failed"></li>
          <li nexaStep label="Deploy" loading></li>
          <li nexaStep label="Announce" optional></li>
          <li nexaStep label="Archive" disabled><span nexaStepIcon>★</span></li>
        </ol>
      </nexa-stepper>
    </div>`,
  }),
};

/** Type something, go on and come back: the text is still there. */
export const WithPanels: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(40rem, 90vw)">
      <nexa-stepper clickable>
        <ol nexaStepperList aria-label="Sign up">
          <li nexaStep label="Account"></li>
          <li nexaStep label="Profile"></li>
        </ol>
        <div [nexaStepperPanel]="0"><nexa-input label="Email" type="email" /></div>
        <div [nexaStepperPanel]="1"><nexa-input label="Display name" /></div>
        <div nexaStepperPanel="complete">All done, welcome!</div>
        ${buttons}
      </nexa-stepper>
    </div>`,
  }),
};

export const VerticalWithContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(28rem, 90vw)">
      <nexa-stepper orientation="vertical">
        <ol nexaStepperList aria-label="Setup">
          <li nexaStep label="Install" description="One command">
            Run the installer and wait for it to finish. ${buttons}
          </li>
          <li nexaStep label="Connect">Enter the address of your server. ${buttons}</li>
          <li nexaStep label="Finish">Check that everything works. ${buttons}</li>
        </ol>
        <div nexaStepperPanel="complete">Everything is set up.</div>
      </nexa-stepper>
    </div>`,
  }),
};
