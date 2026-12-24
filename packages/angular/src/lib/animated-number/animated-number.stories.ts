import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NexaAnimatedNumber } from "./animated-number";

type Args = { value: number; duration: number; prefix: string; suffix: string; locale: string };
const moduleMetadata = { imports: [NexaAnimatedNumber, NexaButton] };
const inputs = `style="font-size: 40px" [value]="value" [duration]="duration" [prefix]="prefix" [suffix]="suffix" [locale]="locale"`;

const meta: Meta<Args> = {
  title: "Components/Animated number",
  args: { value: 12500, duration: 1200, prefix: "", suffix: "+", locale: "en" },
  argTypes: { locale: { control: "inline-radio", options: ["en", "nl", "fr"] } },
  render: (args) => ({ props: args, moduleMetadata, template: `<nexa-animated-number ${inputs} />` }),
};

export default meta;
type Story = StoryObj<Args>;

/** Change `value` in the controls: it counts on from the number on screen. */
export const Default: Story = {};
export const Money: Story = {
  args: { suffix: "", value: 1280 },
  render: (args) => ({
    props: { ...args, euro: { style: "currency", currency: "EUR" } },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; justify-items: center">
      <nexa-animated-number ${inputs} [format]="euro" />
      <div style="display: flex; gap: 8px">
        <button nexaButton variant="secondary" (click)="value = value - 350">Less</button>
        <button nexaButton (click)="value = value + 350">More</button>
      </div>
    </div>`,
  }),
};
