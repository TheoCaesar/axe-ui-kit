import { READING_PROGRESS_COLORS, READING_PROGRESS_POSITIONS, READING_PROGRESS_SIZES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { ReadingProgress, type ReadingProgressProps } from "./reading-progress";

const meta = {
  title: "Components/Reading progress",
  component: ReadingProgress,
  args: { color: "primary", size: "md", position: "top" },
  argTypes: {
    color: { control: "inline-radio", options: READING_PROGRESS_COLORS },
    size: { control: "inline-radio", options: READING_PROGRESS_SIZES },
    position: { control: "inline-radio", options: READING_PROGRESS_POSITIONS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<ReadingProgressProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const lines = (count: number, text: string) =>
  Array.from({ length: count }, (_, i) => (
    <p key={i} style={{ maxWidth: 560, lineHeight: 1.7 }}>
      {text}
    </p>
  ));

export const APage: Story = {
  render: (args) => (
    <>
      <ReadingProgress {...args} />
      {lines(30, "Scroll down and look at the line at the edge of the page. It fills while you read.")}
    </>
  ),
};

function ArticleDemo(args: ReadingProgressProps) {
  const article = useRef<HTMLElement>(null);
  return (
    <>
      <ReadingProgress {...args} article={article} />
      <article ref={article}>{lines(18, "This is the article. Only this part counts.")}</article>
      <h2>Comments</h2>
      {lines(18, "The line is already full here.")}
    </>
  );
}
export const OnlyTheArticle: Story = { render: (args) => <ArticleDemo {...args} /> };
