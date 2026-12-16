import { TABS_ACTIVATION_MODES, TABS_ORIENTATIONS, TABS_SIZES, TABS_VARIANTS } from "@axe-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { AXE_TABS } from "./tabs";

type Args = {
  variant: (typeof TABS_VARIANTS)[number];
  size: (typeof TABS_SIZES)[number];
  orientation: (typeof TABS_ORIENTATIONS)[number];
  activationMode: (typeof TABS_ACTIVATION_MODES)[number];
  fitted: boolean;
  loop: boolean;
  dir: "ltr" | "rtl";
};

const meta: Meta<Args> = {
  title: "Components/Tabs",
  parameters: { layout: "padded" },
  args: {
    variant: "line",
    size: "md",
    orientation: "horizontal",
    activationMode: "automatic",
    fitted: false,
    loop: true,
    dir: "ltr",
  },
  argTypes: {
    variant: { control: "select", options: TABS_VARIANTS },
    size: { control: "select", options: TABS_SIZES },
    orientation: { control: "inline-radio", options: TABS_ORIENTATIONS },
    activationMode: { control: "inline-radio", options: TABS_ACTIVATION_MODES },
    dir: { control: "inline-radio", options: ["ltr", "rtl"] },
  },
  render: (args) => ({
    props: { ...args, value: undefined },
    moduleMetadata: { imports: [AXE_TABS] },
    template: `
      <axe-tabs [(value)]="value" [variant]="variant" [size]="size" [orientation]="orientation"
        [activationMode]="activationMode" [fitted]="fitted" [loop]="loop" [dir]="dir">
        <div axeTabList aria-label="Account settings">
          <button axeTab value="profile">Profile</button>
          <button axeTab value="password">Password</button>
          <button axeTab value="billing" disabled>Billing</button>
          <button axeTab value="team">Team</button>
        </div>
        <div axeTabPanel value="profile">Your name, photo and bio.</div>
        <div axeTabPanel value="password">Change your password here.</div>
        <div axeTabPanel value="billing">Billing is disabled on this plan.</div>
        <div axeTabPanel value="team">Invite people to your team.</div>
      </axe-tabs>
      <p>value: {{ value ?? "(first enabled tab)" }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Line: Story = {};
export const Enclosed: Story = { args: { variant: "enclosed" } };
export const Pills: Story = { args: { variant: "pills" } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const Fitted: Story = { args: { fitted: true } };
/** Arrow keys only move focus; press Enter or Space to open a tab. */
export const ManualActivation: Story = { args: { activationMode: "manual" } };
export const RightToLeft: Story = { args: { dir: "rtl" } };
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };
