import { SCROLL_TO_TOP_PLACEMENTS, SCROLL_TO_TOP_SIZES, SCROLL_TO_TOP_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { ScrollToTop, type ScrollToTopProps } from "./scroll-to-top";

const meta = {
  title: "Components/Scroll to top",
  component: ScrollToTop,
  args: { placement: "bottom-end", size: "md", variant: "primary", showProgress: false, threshold: 200 },
  argTypes: {
    placement: { control: "inline-radio", options: SCROLL_TO_TOP_PLACEMENTS },
    size: { control: "inline-radio", options: SCROLL_TO_TOP_SIZES },
    variant: { control: "inline-radio", options: SCROLL_TO_TOP_VARIANTS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<ScrollToTopProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const text = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <p key={i} style={{ maxWidth: 560, lineHeight: 1.7 }}>
      {i === 0
        ? "Scroll down, and a button shows up in the corner."
        : "The rain had stopped an hour ago, and still nobody went outside. There was tea, and there was time."}
    </p>
  ));

export const APage: Story = {
  render: (args) => (
    <>
      {text(30)}
      <ScrollToTop {...args} />
    </>
  ),
};
/** The ring shows how far you are. */
export const WithProgress: Story = { args: { showProgress: true, variant: "surface" }, render: APage.render };

function BoxDemo(args: ScrollToTopProps) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div style={{ position: "relative", maxWidth: 420 }}>
      <div
        ref={box}
        tabIndex={0}
        style={{
          height: 280,
          overflow: "auto",
          padding: 16,
          borderRadius: "var(--nexa-radius-lg)",
          background: "var(--nexa-color-panel)",
        }}
      >
        {text(12)}
      </div>
      <ScrollToTop {...args} container={box} />
    </div>
  );
}
export const InABox: Story = { args: { threshold: 80, size: "sm" }, render: (args) => <BoxDemo {...args} /> };
