import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { RELATIVE_TIME_STYLES, type RelativeTimeStyle } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaRelativeTime } from "./relative-time";

type Args = { value: number; format: RelativeTimeStyle; locale: string };
const moduleMetadata = { imports: [NexaButton, NexaRelativeTime] };
const minute = 60_000;
const start = Date.now();

const meta: Meta<Args> = {
  title: "Components/Relative time",
  args: { value: Date.now() - 5 * minute, format: "long", locale: "en" },
  argTypes: {
    value: { control: "date" },
    format: { control: "inline-radio", options: RELATIVE_TIME_STYLES },
    locale: { control: "inline-radio", options: ["en", "nl", "fr", "ar", "ja"] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<time [nexaRelativeTime]="value" [format]="format" [locale]="locale"></time>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Hold the pointer on it to see the exact time. */
export const Default: Story = {};
export const NearAndFar: Story = {
  render: (args) => ({
    props: {
      ...args,
      moments: [0, -5, -3 * 60, -24 * 60, -20 * 24 * 60, 45.5].map((minutes) => start + minutes * minute),
    },
    moduleMetadata,
    template: `<ul style="display: grid; gap: 8px">
      @for (moment of moments; track moment) {
        <li><time [nexaRelativeTime]="moment" [format]="format" [locale]="locale"></time></li>
      }
    </ul>`,
  }),
};
/** Wait a minute: it changes by itself. */
export const StaysRight: Story = {
  render: (args) => ({
    props: { ...args, saved: Date.now(), now: () => Date.now() },
    moduleMetadata,
    template: `<div style="display: flex; gap: 16px; align-items: center">
      <button nexaButton (click)="saved = now()">Save</button>
      <span>Saved <time [nexaRelativeTime]="saved" [format]="format" [locale]="locale"></time></span>
    </div>`,
  }),
};
