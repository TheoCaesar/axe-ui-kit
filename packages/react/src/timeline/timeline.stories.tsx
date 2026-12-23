import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  TIMELINE_ALIGNS,
  TIMELINE_COLORS,
  TIMELINE_ORIENTATIONS,
  TIMELINE_SIZES,
  TIMELINE_TIME_POSITIONS,
  TIMELINE_VARIANTS,
} from "@nexa-ui/core";
import { Timeline, TimelineItem } from "./timeline";

const meta = {
  title: "Components/Timeline",
  component: Timeline,
  argTypes: {
    orientation: { control: "select", options: TIMELINE_ORIENTATIONS },
    align: { control: "select", options: TIMELINE_ALIGNS },
    variant: { control: "select", options: TIMELINE_VARIANTS },
    size: { control: "select", options: TIMELINE_SIZES },
    timePosition: { control: "select", options: TIMELINE_TIME_POSITIONS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d={d} />
  </svg>
);
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const events = [
  <TimelineItem key="1" time="09:12" title="Ordered">
    Paid by card.
  </TimelineItem>,
  <TimelineItem key="2" time="11:40" title="Packed" />,
  <TimelineItem key="3" time="14:30" title="On its way" line="dashed">
    With the courier.
  </TimelineItem>,
  <TimelineItem key="4" time="Tomorrow" title="Delivery" color="neutral" />,
];

export const Default: Story = { render: (args) => <Timeline {...args}>{events}</Timeline> };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(3, 1fr)" }}>
      {TIMELINE_SIZES.map((size) => (
        <Timeline key={size} size={size}>
          {events}
        </Timeline>
      ))}
    </div>
  ),
};
/** The dots, with and without an icon, in every colour. */
export const Dots: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(3, 1fr)" }}>
      {TIMELINE_VARIANTS.map((variant) => (
        <Timeline key={variant} variant={variant}>
          {TIMELINE_COLORS.map((color) => (
            <TimelineItem key={color} color={color} title={color} icon={<Icon d={CHECK} />} />
          ))}
          <TimelineItem title="no icon" />
          <TimelineItem title="loading" loading />
        </Timeline>
      ))}
    </div>
  ),
};
export const Sides: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 48, maxWidth: 560 }}>
      {TIMELINE_ALIGNS.map((align) =>
        TIMELINE_TIME_POSITIONS.map((position) => (
          <Timeline key={align + position} align={align} timePosition={position}>
            {events}
          </Timeline>
        )),
      )}
    </div>
  ),
};
export const Horizontal: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 48 }}>
      <Timeline orientation="horizontal">{events}</Timeline>
      <Timeline orientation="horizontal" timePosition="opposite">
        <TimelineItem time="Monday" title="Ordered" color="success" icon={<Icon d={CHECK} />}>
          Paid by card, and confirmed by email a minute later.
        </TimelineItem>
        <TimelineItem time="Tuesday" title="Packed" color="success" icon={<Icon d={CHECK} />} />
        <TimelineItem time="Today" title="On its way" loading line="dashed" />
        <TimelineItem time="Tomorrow" title="Delivery" color="neutral" />
      </Timeline>
    </div>
  ),
};
