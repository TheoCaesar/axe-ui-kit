import { COOKIE_NOTICE_PLACEMENTS, type CookieChoice } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Link } from "../link/link";
import { CookieNotice, type CookieNoticeProps } from "./cookie-notice";

const meta = {
  title: "Components/Cookie notice",
  component: CookieNotice,
  args: { placement: "bottom", bordered: false },
  argTypes: { placement: { control: "inline-radio", options: COOKIE_NOTICE_PLACEMENTS } },
  parameters: { layout: "padded" },
} satisfies Meta<CookieNoticeProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** These stories remember nothing, so the notice comes back every time. */
function Demo(args: CookieNoticeProps) {
  const [choice, setChoice] = useState<CookieChoice | null>(null);
  return (
    <>
      <p>{choice ? `You allowed: ${choice.accepted.join(", ")}.` : "No answer yet."}</p>
      <Button variant="secondary" onClick={() => setChoice(null)}>
        Cookie settings
      </Button>
      <CookieNotice {...args} storageKey={null} open={!choice} onDecide={setChoice} />
    </>
  );
}
export const AtTheBottom: Story = { render: (args) => <Demo {...args} /> };
export const InACorner: Story = { args: { placement: "bottom-end" }, render: AtTheBottom.render };
export const YourOwnText: Story = {
  args: {
    placement: "bottom-start",
    labels: { title: "A word about cookies", acceptAll: "Fine", onlyNecessary: "No, thanks" },
    children: (
      <>
        We like to know which pages help people. Read more in our <Link href="#privacy">privacy page</Link>.
      </>
    ),
  },
  render: AtTheBottom.render,
};
