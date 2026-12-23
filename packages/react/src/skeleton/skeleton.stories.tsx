import type { Meta, StoryObj } from "@storybook/react-vite";
import { SKELETON_ANIMATIONS, SKELETON_VARIANTS } from "@nexa-ui/core";
import { useEffect, useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Skeleton } from "./skeleton";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: { variant: "rounded", width: 240, height: 120 },
  argTypes: {
    variant: { control: "select", options: SKELETON_VARIANTS },
    animation: { control: "inline-radio", options: SKELETON_ANIMATIONS },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12, width: 240 }}>
      <Skeleton variant="text" />
      <Skeleton variant="circular" width={40} />
      <Skeleton variant="rectangular" height={60} />
      <Skeleton variant="rounded" height={60} />
    </div>
  ),
};
export const Wave: Story = { args: { animation: "wave" } };
export const Paragraph: Story = {
  render: () => (
    <div style={{ width: 320 }}>
      <Skeleton lines={4} />
    </div>
  ),
};
/** A card placeholder made of several shapes. */
export const Card: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12, width: 320 }} aria-busy="true">
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Skeleton variant="circular" width={40} animation="wave" />
        <div style={{ flex: 1 }}>
          <Skeleton width="60%" animation="wave" />
          <Skeleton width="40%" animation="wave" />
        </div>
      </div>
      <Skeleton variant="rounded" height={140} animation="wave" />
      <Skeleton lines={2} animation="wave" />
    </div>
  ),
};

function LoadingDemo() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 2000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Skeleton variant="circular" loading={!loaded}>
        <Avatar name="Ada Lovelace" />
      </Skeleton>
      <Skeleton loading={!loaded}>
        <strong>Ada Lovelace</strong>
      </Skeleton>
    </div>
  );
}

/** Wrapping real content: the skeleton takes its size, then the content appears after 2 seconds. */
export const WrapsContent: Story = { render: () => <LoadingDemo /> };
