import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { NexaAlert } from "../alert/alert";
import { bind } from "./finance-story";
import { NexaTermsAcceptance } from "./terms-acceptance";

const moduleMetadata = { imports: [NexaTermsAcceptance, NexaAlert] };
const meta: Meta = {
  title: "Finance/TermsAcceptance",
  args: { version: "Version 4, 1 December 2026" },
  argTypes: { variant: { control: "select", options: FINANCE_VARIANTS } },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, answer: "", numbers: [1, 2, 3, 4, 5, 6] },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px; max-width: 560px">
      <nexa-terms-acceptance ${bind(args)} declinable (accepted)="answer = 'You accepted the terms.'" (declined)="answer = 'You declined the terms.'">
        @for (one of numbers; track one) {
          <p><strong>{{ one }}. An example.</strong> This is not a real agreement. It is only here so that there is something to scroll through, as in the terms of a bank account. Your own text goes here, with headings, lists and links.</p>
        }
      </nexa-terms-acceptance>
      @if (answer) { <nexa-alert>{{ answer }}</nexa-alert> }
    </div>`,
  }),
};
export default meta;
type Story = StoryObj;

/** Scroll to the end first. */
export const Default: Story = {};
export const OnlyTheButton: Story = { args: { hideCheckbox: true } };
export const WithoutScrolling: Story = { args: { skipReading: true } };
