import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { COOKIE_NOTICE_PLACEMENTS, type CookieNoticePlacement } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaLink } from "../link/link";
import { NexaCookieNotice } from "./cookie-notice";

type Args = { placement: CookieNoticePlacement; bordered: boolean };
/** These stories remember nothing, so the notice comes back every time. */
const demo = (args: Args, more = "", content = "") => ({
  props: { ...args, choice: null },
  moduleMetadata: { imports: [NexaButton, NexaCookieNotice, NexaLink] },
  template: `<p>{{ choice ? "You allowed: " + choice.accepted.join(", ") + "." : "No answer yet." }}</p>
    <button nexaButton variant="secondary" (click)="choice = null">Cookie settings</button>
    <nexa-cookie-notice [placement]="placement" [bordered]="bordered" [storageKey]="null" [open]="!choice"
      (decide)="choice = $event" ${more}>${content}</nexa-cookie-notice>`,
});

const meta: Meta<Args> = {
  title: "Components/Cookie notice",
  args: { placement: "bottom", bordered: false },
  argTypes: { placement: { control: "inline-radio", options: COOKIE_NOTICE_PLACEMENTS } },
  parameters: { layout: "padded" },
  render: (args) => demo(args),
};

export default meta;
type Story = StoryObj<Args>;

export const AtTheBottom: Story = {};
export const InACorner: Story = { args: { placement: "bottom-end" } };
export const YourOwnText: Story = {
  args: { placement: "bottom-start" },
  render: (args) =>
    demo(
      args,
      `[labels]="{ title: 'A word about cookies', acceptAll: 'Fine', onlyNecessary: 'No, thanks' }"`,
      `We like to know which pages help people. Read more in our <a nexaLink href="#privacy">privacy page</a>.`,
    ),
};
