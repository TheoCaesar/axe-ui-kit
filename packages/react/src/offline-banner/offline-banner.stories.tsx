import { OFFLINE_BANNER_PLACEMENTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Switch } from "../switch/switch";
import { OfflineBanner, useOnline, type OfflineBannerProps } from "./offline-banner";

const meta = {
  title: "Components/Offline banner",
  component: OfflineBanner,
  args: { placement: "bottom", restoredTime: 3000 },
  argTypes: { placement: { control: "inline-radio", options: OFFLINE_BANNER_PLACEMENTS } },
} satisfies Meta<OfflineBannerProps>;

export default meta;
type Story = StoryObj<typeof meta>;

function Demo(args: OfflineBannerProps) {
  const [online, setOnline] = useState(false);
  return (
    <div style={{ display: "grid", gap: 16, justifyItems: "center" }}>
      <Switch checked={online} onCheckedChange={setOnline}>
        There is internet
      </Switch>
      <OfflineBanner {...args} online={online} onRetry={() => setOnline(true)} />
    </div>
  );
}
/** Turn the switch on and off. */
export const TryIt: Story = { render: (args) => <Demo {...args} /> };

function RealDemo(args: OfflineBannerProps) {
  const online = useOnline();
  return (
    <>
      <p>The browser says: {online ? "online" : "offline"}. Turn off your network to see the banner.</p>
      <OfflineBanner {...args} />
    </>
  );
}
export const ListensToTheBrowser: Story = { render: (args) => <RealDemo {...args} /> };
