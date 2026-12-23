import { SKELETON_ANIMATIONS, SKELETON_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAvatar } from "../avatar/avatar";
import { NexaSkeleton } from "./skeleton";

type Args = {
  variant: (typeof SKELETON_VARIANTS)[number];
  animation: (typeof SKELETON_ANIMATIONS)[number];
  width: string;
  height: string;
};

const meta: Meta<Args> = {
  title: "Components/Skeleton",
  args: { variant: "rounded", animation: "pulse", width: "240px", height: "120px" },
  argTypes: {
    variant: { control: "select", options: SKELETON_VARIANTS },
    animation: { control: "inline-radio", options: SKELETON_ANIMATIONS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaSkeleton] },
    template: `<nexa-skeleton [variant]="variant" [animation]="animation" [width]="width" [height]="height" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Variants: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSkeleton] },
    template: `<div style="display: grid; gap: 12px; width: 240px">
      <nexa-skeleton variant="text" />
      <nexa-skeleton variant="circular" width="40" />
      <nexa-skeleton variant="rectangular" height="60" />
      <nexa-skeleton variant="rounded" height="60" />
    </div>`,
  }),
};
export const Wave: Story = { args: { animation: "wave" } };
export const Paragraph: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSkeleton] },
    template: `<div style="width: 320px"><nexa-skeleton [lines]="4" /></div>`,
  }),
};
/** A card placeholder made of several shapes. */
export const Card: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSkeleton] },
    template: `<div style="display: grid; gap: 12px; width: 320px" aria-busy="true">
      <div style="display: flex; gap: 12px; align-items: center">
        <nexa-skeleton variant="circular" width="40" animation="wave" />
        <div style="flex: 1">
          <nexa-skeleton width="60%" animation="wave" />
          <nexa-skeleton width="40%" animation="wave" />
        </div>
      </div>
      <nexa-skeleton variant="rounded" height="140" animation="wave" />
      <nexa-skeleton [lines]="2" animation="wave" />
    </div>`,
  }),
};
/** Wrapping real content: the skeleton takes its size, then the content appears after 2 seconds. */
export const WrapsContent: Story = {
  render: () => {
    const props = { loading: true };
    setTimeout(() => (props.loading = false), 2000);
    return {
      props,
      moduleMetadata: { imports: [NexaSkeleton, NexaAvatar] },
      template: `<div style="display: flex; gap: 12px; align-items: center">
        <nexa-skeleton variant="circular" [loading]="loading"><nexa-avatar name="Ada Lovelace" /></nexa-skeleton>
        <nexa-skeleton [loading]="loading"><strong>Ada Lovelace</strong></nexa-skeleton>
      </div>`,
    };
  },
};
