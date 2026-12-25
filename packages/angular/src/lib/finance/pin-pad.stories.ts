import { Component, input, signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { type InputSize } from "@nexa-ui/core";
import { isRightCode, wait } from "./finance-samples";
import { show } from "./finance-story";
import { NexaPinPad } from "./pin-pad";

/** Checks the PIN after half a second. */
@Component({
  selector: "nexa-pin-example",
  imports: [NexaPinPad],
  template: `<nexa-pin-pad
    [length]="length()"
    [shuffle]="shuffle()"
    [size]="size()"
    [label]="status() === 'right' ? 'Welcome back' : undefined"
    [loading]="status() === 'checking'"
    [error]="status() === 'wrong' ? wrongText : null"
    (valueChange)="status.set('open')"
    (completed)="check($event)"
  />`,
})
class PinExample {
  readonly length = input(4);
  readonly shuffle = input(false);
  readonly size = input<InputSize>("md");
  readonly wrongText = "That PIN isn't right.";
  readonly status = signal<"open" | "checking" | "wrong" | "right">("open");
  async check(pin: string): Promise<void> {
    this.status.set("checking");
    await wait(500);
    this.status.set(isRightCode(pin) ? "right" : "wrong");
  }
}

const moduleMetadata = { imports: [PinExample] };
const meta: Meta = {
  title: "Finance/PinPad",
  args: {},
  argTypes: { size: { control: "select", options: ["sm", "md", "lg"] } },
  render: show("nexa-pin-example", { ...moduleMetadata }),
};
export default meta;
type Story = StoryObj;

/** Any PIN is right, except one that begins with a zero. */
export const Default: Story = {};
export const ShuffledKeys: Story = { args: { shuffle: true } };
export const SixDigits: Story = { args: { length: 6 } };
export const Small: Story = { args: { size: "sm" } };
