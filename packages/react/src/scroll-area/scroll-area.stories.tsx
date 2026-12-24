import { SCROLL_AREA_HINTS, SCROLL_AREA_ORIENTATIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollArea, type ScrollAreaProps } from "./scroll-area";

const meta = {
  title: "Components/Scroll area",
  component: ScrollArea,
  args: {
    label: "Rules",
    hint: "shadow",
    orientation: "vertical",
    maxHeight: 220,
    bordered: false,
    hideScrollbar: false,
  },
  argTypes: {
    hint: { control: "inline-radio", options: SCROLL_AREA_HINTS },
    orientation: { control: "inline-radio", options: SCROLL_AREA_ORIENTATIONS },
  },
} satisfies Meta<ScrollAreaProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const paragraphs = Array.from({ length: 8 }, (_, i) => (
  <p key={i} style={{ margin: "0 0 12px" }}>
    {i + 1}. Be kind, say what you mean, and leave the kitchen as you found it. If something breaks, tell
    somebody.
  </p>
));
const render = (args: ScrollAreaProps) => (
  <div style={{ width: 340 }}>
    <ScrollArea {...args}>
      <div style={{ padding: 16 }}>{paragraphs}</div>
    </ScrollArea>
  </div>
);
/** A shadow at the side where there is more. */
export const Shadow: Story = { render };
/** The content fades out. */
export const Fade: Story = { args: { hint: "fade" }, render };
export const Sideways: Story = {
  args: { orientation: "horizontal", maxHeight: undefined, label: "Photos" },
  render: (args) => (
    <div style={{ width: 360 }}>
      <ScrollArea {...args}>
        <div style={{ display: "flex", gap: 12, padding: 12, width: "max-content" }}>
          {[210, 190, 170, 150, 130, 110, 90].map((hue) => (
            <div
              key={hue}
              style={{ width: 120, height: 90, borderRadius: 8, background: `hsl(${hue} 60% 60%)` }}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  ),
};
