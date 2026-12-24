import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  COUNTDOWN_SIZES,
  COUNTDOWN_VARIANTS,
  type CountdownSize,
  type CountdownVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_COUNTDOWN } from "./countdown";

type Args = { to: number; variant: CountdownVariant; size: CountdownSize; locale: string; bordered: boolean };
const moduleMetadata = { imports: [NEXA_COUNTDOWN, NexaButton] };
const inputs = `[variant]="variant" [locale]="locale" [bordered]="bordered"`;

const meta: Meta<Args> = {
  title: "Components/Countdown",
  args: {
    to: Date.now() + 12 * 24 * 60 * 60_000 + 5_000_000,
    variant: "boxes",
    size: "md",
    locale: "en",
    bordered: false,
  },
  argTypes: {
    to: { control: "date" },
    variant: { control: "inline-radio", options: COUNTDOWN_VARIANTS },
    size: { control: "inline-radio", options: COUNTDOWN_SIZES },
    locale: { control: "inline-radio", options: ["en", "nl", "fr"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-countdown [to]="to" [size]="size" ${inputs} />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Boxes: Story = {};
export const Sizes: Story = {
  render: (args) => ({
    props: { ...args, sizes: COUNTDOWN_SIZES },
    moduleMetadata,
    template: `<div style="display: grid; gap: 24px; justify-items: center">
      @for (s of sizes; track s) { <nexa-countdown [to]="to" [size]="s" ${inputs} /> }
    </div>`,
  }),
};
export const InText: Story = {
  args: { variant: "text" },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<p>The sale ends in <nexa-countdown [to]="to" [size]="size" ${inputs} />.</p>`,
  }),
};
/** Ten seconds, and then another text. */
export const WhenItIsOver: Story = {
  render: (args) => ({
    props: {
      ...args,
      end: Date.now() + 10_000,
      units: ["minute", "second"],
      soon: () => Date.now() + 10_000,
    },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; justify-items: center">
      <nexa-countdown [to]="end" [units]="units" [size]="size" ${inputs}>
        <span nexaCountdownCompleted>We are live!</span>
      </nexa-countdown>
      <button nexaButton variant="secondary" (click)="end = soon()">Again</button>
    </div>`,
  }),
};
