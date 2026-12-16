import type { Meta, StoryObj } from "@storybook/react-vite";
import { TABS_ACTIVATION_MODES, TABS_ORIENTATIONS, TABS_SIZES, TABS_VARIANTS } from "@axe-ui/core";
import { useState } from "react";
import { Tabs, TabsList, TabsPanel, TabsTrigger, type TabsProps } from "./tabs";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: { layout: "padded" },
  args: {
    variant: "line",
    size: "md",
    orientation: "horizontal",
    activationMode: "automatic",
    fitted: false,
    loop: true,
  },
  argTypes: {
    variant: { control: "select", options: TABS_VARIANTS },
    size: { control: "select", options: TABS_SIZES },
    orientation: { control: "inline-radio", options: TABS_ORIENTATIONS },
    activationMode: { control: "inline-radio", options: TABS_ACTIVATION_MODES },
    dir: { control: "inline-radio", options: ["ltr", "rtl"] },
  },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="Account settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
        <TabsTrigger value="team">Team</TabsTrigger>
      </TabsList>
      <TabsPanel value="profile">Your name, photo and bio.</TabsPanel>
      <TabsPanel value="password">Change your password here.</TabsPanel>
      <TabsPanel value="billing">Billing is disabled on this plan.</TabsPanel>
      <TabsPanel value="team">Invite people to your team.</TabsPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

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

function ControlledDemo(args: TabsProps) {
  const [value, setValue] = useState("password");
  return (
    <>
      <p>Selected: {value}</p>
      <Tabs {...args} value={value} onValueChange={setValue}>
        <TabsList aria-label="Controlled tabs">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
        </TabsList>
        <TabsPanel value="profile">Profile panel</TabsPanel>
        <TabsPanel value="password">Password panel</TabsPanel>
      </Tabs>
    </>
  );
}

export const Controlled: Story = { render: (args) => <ControlledDemo {...args} /> };
