import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  READING_PROGRESS_COLORS,
  READING_PROGRESS_POSITIONS,
  READING_PROGRESS_SIZES,
  type ReadingProgressColor,
  type ReadingProgressPosition,
  type ReadingProgressSize,
} from "@nexa-ui/core";
import { NexaReadingProgress } from "./reading-progress";

type Args = { color: ReadingProgressColor; size: ReadingProgressSize; position: ReadingProgressPosition };
const moduleMetadata = { imports: [NexaReadingProgress] };
const inputs = `[color]="color" [size]="size" [position]="position"`;
const lines = (text: string) =>
  `@for (row of rows; track row) { <p style="max-width: 560px; line-height: 1.7">${text}</p> }`;

const meta: Meta<Args> = {
  title: "Components/Reading progress",
  args: { color: "primary", size: "md", position: "top" },
  argTypes: {
    color: { control: "inline-radio", options: READING_PROGRESS_COLORS },
    size: { control: "inline-radio", options: READING_PROGRESS_SIZES },
    position: { control: "inline-radio", options: READING_PROGRESS_POSITIONS },
  },
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<Args>;

const rows = Array.from({ length: 24 }, (_, i) => i);
export const APage: Story = {
  render: (args) => ({
    props: { ...args, rows },
    moduleMetadata,
    template: `<nexa-reading-progress ${inputs} />
      ${lines("Scroll down and look at the line at the edge of the page. It fills while you read.")}`,
  }),
};
export const OnlyTheArticle: Story = {
  render: (args) => ({
    props: { ...args, rows },
    moduleMetadata,
    template: `<nexa-reading-progress ${inputs} [article]="article" />
      <article #article>${lines("This is the article. Only this part counts.")}</article>
      <h2>Comments</h2>
      ${lines("The line is already full here.")}`,
  }),
};
