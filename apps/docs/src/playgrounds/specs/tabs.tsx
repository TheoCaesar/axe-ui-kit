import {
  TABS_ACTIVATION_MODES,
  TABS_ORIENTATIONS,
  TABS_RADII,
  TABS_SIZES,
  TABS_VARIANTS,
} from "@nexa-ui/core";
import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(TABS_VARIANTS, "line"),
    size: oneOf(TABS_SIZES, "md"),
    radius: oneOf(TABS_RADII),
    orientation: oneOf(TABS_ORIENTATIONS, "horizontal"),
    activationMode: oneOf(TABS_ACTIVATION_MODES, "automatic"),
    fitted: bool(),
    loop: bool(true),
  },
  render: (props) => (
    <Tabs defaultValue="profile" {...props}>
      <TabsList aria-label="Account">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Billing
        </TabsTrigger>
      </TabsList>
      <TabsPanel value="profile">Your name, photo and bio.</TabsPanel>
      <TabsPanel value="password">Change your password here.</TabsPanel>
      <TabsPanel value="billing">Your invoices.</TabsPanel>
    </Tabs>
  ),
  react: (a) => `<Tabs defaultValue="profile"${a}>
  <TabsList aria-label="Account">
    <TabsTrigger value="profile">Profile</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
    <TabsTrigger value="billing" disabled>Billing</TabsTrigger>
  </TabsList>
  <TabsPanel value="profile">Your name, photo and bio.</TabsPanel>
  <TabsPanel value="password">Change your password here.</TabsPanel>
  <TabsPanel value="billing">Your invoices.</TabsPanel>
</Tabs>`,
  angular: (a) => `<nexa-tabs value="profile"${a}>
  <div nexaTabList aria-label="Account">
    <button nexaTab value="profile">Profile</button>
    <button nexaTab value="password">Password</button>
    <button nexaTab value="billing" disabled>Billing</button>
  </div>
  <div nexaTabPanel value="profile">Your name, photo and bio.</div>
  <div nexaTabPanel value="password">Change your password here.</div>
  <div nexaTabPanel value="billing">Your invoices.</div>
</nexa-tabs>`,
} satisfies PlaygroundSpec;
