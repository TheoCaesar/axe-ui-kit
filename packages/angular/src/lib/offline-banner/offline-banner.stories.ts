import { Component, input } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { OFFLINE_BANNER_PLACEMENTS, type OfflineBannerPlacement } from "@nexa-ui/core";
import { NexaSwitch } from "../switch/switch";
import { NexaOfflineBanner, injectOnline } from "./offline-banner";

@Component({
  selector: "story-real-offline",
  imports: [NexaOfflineBanner],
  template: `<p>
      The browser says: {{ online() ? "online" : "offline" }}. Turn off your network to see the banner.
    </p>
    <nexa-offline-banner [placement]="placement()" />`,
})
class RealDemo {
  readonly placement = input<OfflineBannerPlacement>();
  readonly online = injectOnline();
}

type Args = { placement: OfflineBannerPlacement; restoredTime: number };
const meta: Meta<Args> = {
  title: "Components/Offline banner",
  args: { placement: "bottom", restoredTime: 3000 },
  argTypes: { placement: { control: "inline-radio", options: OFFLINE_BANNER_PLACEMENTS } },
};

export default meta;
type Story = StoryObj<Args>;

/** Turn the switch on and off. */
export const TryIt: Story = {
  render: (args) => ({
    props: { ...args, online: false },
    moduleMetadata: { imports: [NexaOfflineBanner, NexaSwitch] },
    template: `<div style="display: grid; gap: 16px; justify-items: center">
      <nexa-switch [(checked)]="online">There is internet</nexa-switch>
      <nexa-offline-banner showRetry [online]="online" [placement]="placement" [restoredTime]="restoredTime" (retry)="online = true" />
    </div>`,
  }),
};
export const ListensToTheBrowser: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [RealDemo] },
    template: `<story-real-offline [placement]="placement" />`,
  }),
};
