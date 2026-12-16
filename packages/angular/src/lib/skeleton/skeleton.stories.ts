import { SKELETON_ANIMATIONS, SKELETON_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AxeAvatar } from "../avatar/avatar";
import { AxeSkeleton } from "./skeleton";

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
    moduleMetadata: { imports: [AxeSkeleton] },
    template: `<axe-skeleton [variant]="variant" [animation]="animation" [width]="width" [height]="height" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Variants: Story = {
  render: () => ({
    moduleMetadata: { imports: [AxeSkeleton] },
    template: `<div style="display: grid; gap: 12px; width: 240px">
      <axe-skeleton variant="text" />
      <axe-skeleton variant="circular" width="40" />
      <axe-skeleton variant="rectangular" height="60" />
      <axe-skeleton variant="rounded" height="60" />
    </div>`,
  }),
};
export const Wave: Story = { args: { animation: "wave" } };
export const Paragraph: Story = {
  render: () => ({
    moduleMetadata: { imports: [AxeSkeleton] },
    template: `<div style="width: 320px"><axe-skeleton [lines]="4" /></div>`,
  }),
};
/** A card placeholder made of several shapes. */
export const Card: Story = {
  render: () => ({
    moduleMetadata: { imports: [AxeSkeleton] },
    template: `<div style="display: grid; gap: 12px; width: 320px" aria-busy="true">
      <div style="display: flex; gap: 12px; align-items: center">
        <axe-skeleton variant="circular" width="40" animation="wave" />
        <div style="flex: 1">
          <axe-skeleton width="60%" animation="wave" />
          <axe-skeleton width="40%" animation="wave" />
        </div>
      </div>
      <axe-skeleton variant="rounded" height="140" animation="wave" />
      <axe-skeleton [lines]="2" animation="wave" />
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
      moduleMetadata: { imports: [AxeSkeleton, AxeAvatar] },
      template: `<div style="display: flex; gap: 12px; align-items: center">
        <axe-skeleton variant="circular" [loading]="loading"><axe-avatar name="Ada Lovelace" /></axe-skeleton>
        <axe-skeleton [loading]="loading"><strong>Ada Lovelace</strong></axe-skeleton>
      </div>`,
    };
  },
};
