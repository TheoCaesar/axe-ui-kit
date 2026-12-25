import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { bind } from "./finance-story";
import { NexaSessionTimeout } from "./session-timeout";

const moduleMetadata = { imports: [NexaSessionTimeout, NexaButton] };
const meta: Meta = {
  title: "Finance/SessionTimeout",
  args: { timeout: 25, warning: 20 },
  render: (args) => ({
    props: { ...args, out: false },
    moduleMetadata,
    template: `<div style="display: grid; gap: 12px; justify-items: center">
      @if (out) { <p>You are signed out.</p><button nexaButton (click)="out = false">Sign in again</button> }
      @else { <p>Don't move the mouse for {{ timeout - warning }} seconds.</p> }
      <nexa-session-timeout ${bind(args)} [disabled]="out" (timedOut)="out = true" />
    </div>`,
  }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
