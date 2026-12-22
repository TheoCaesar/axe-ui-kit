import { STEPPER_LABEL_POSITIONS, STEPPER_ORIENTATIONS, STEPPER_SIZES, STEPPER_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeButton } from "../button/button";
import { AxeInput } from "../input/input";
import { AXE_STEPPER } from "./stepper";

type Args = {
  orientation: (typeof STEPPER_ORIENTATIONS)[number];
  variant: (typeof STEPPER_VARIANTS)[number];
  size: (typeof STEPPER_SIZES)[number];
  labelPosition: (typeof STEPPER_LABEL_POSITIONS)[number];
  clickable: boolean;
  linear: boolean;
  value: number;
};

const imports = [...AXE_STEPPER, AxeButton, AxeInput];
const buttons = `<div style="display: flex; gap: 0.5rem; margin-top: 1.5rem">
  <button axeButton axeStepperPrevious variant="secondary">Back</button>
  <button axeButton axeStepperNext>Next</button>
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
      <axe-stepper [orientation]="orientation" [variant]="variant" [size]="size" [labelPosition]="labelPosition"
        [clickable]="clickable" [linear]="linear" [(value)]="value">
        <ol axeStepperList aria-label="Checkout">
          <li axeStep label="Address" description="Where to send it"></li>
          <li axeStep label="Payment" description="Card or invoice"></li>
          <li axeStep label="Review" description="Check your order"></li>
        </ol>
        ${buttons}
      </axe-stepper>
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

const small = (size: string) => `<axe-stepper size="${size}" [value]="1">
  <ol axeStepperList aria-label="Size ${size}">
    <li axeStep label="Address"></li><li axeStep label="Payment"></li><li axeStep label="Review"></li>
  </ol>
</axe-stepper>`;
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
      <axe-stepper [value]="2">
        <ol axeStepperList aria-label="Release">
          <li axeStep label="Build"></li>
          <li axeStep label="Test" error description="2 tests failed"></li>
          <li axeStep label="Deploy" loading></li>
          <li axeStep label="Announce" optional></li>
          <li axeStep label="Archive" disabled><span axeStepIcon>★</span></li>
        </ol>
      </axe-stepper>
    </div>`,
  }),
};

/** Type something, go on and come back: the text is still there. */
export const WithPanels: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(40rem, 90vw)">
      <axe-stepper clickable>
        <ol axeStepperList aria-label="Sign up">
          <li axeStep label="Account"></li>
          <li axeStep label="Profile"></li>
        </ol>
        <div [axeStepperPanel]="0"><axe-input label="Email" type="email" /></div>
        <div [axeStepperPanel]="1"><axe-input label="Display name" /></div>
        <div axeStepperPanel="complete">All done, welcome!</div>
        ${buttons}
      </axe-stepper>
    </div>`,
  }),
};

export const VerticalWithContent: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(28rem, 90vw)">
      <axe-stepper orientation="vertical">
        <ol axeStepperList aria-label="Setup">
          <li axeStep label="Install" description="One command">
            Run the installer and wait for it to finish. ${buttons}
          </li>
          <li axeStep label="Connect">Enter the address of your server. ${buttons}</li>
          <li axeStep label="Finish">Check that everything works. ${buttons}</li>
        </ol>
        <div axeStepperPanel="complete">Everything is set up.</div>
      </axe-stepper>
    </div>`,
  }),
};
