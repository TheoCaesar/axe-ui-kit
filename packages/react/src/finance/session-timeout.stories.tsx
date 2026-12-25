import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { SessionTimeout } from "./session-timeout";

const meta = {
  title: "Finance/SessionTimeout",
  component: SessionTimeout,
  args: { timeout: 25, warning: 20, onTimeout: () => {} },
  render: function Render(args) {
    const [state, setState] = useState<"in" | "out">("in");
    return (
      <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        {state === "in" ? (
          <p>Don&apos;t move the mouse for {Number(args.timeout) - Number(args.warning)} seconds.</p>
        ) : (
          <>
            <p>You are signed out.</p>
            <Button onClick={() => setState("in")}>Sign in again</Button>
          </>
        )}
        <SessionTimeout {...args} disabled={state === "out"} onTimeout={() => setState("out")} />
      </div>
    );
  },
} satisfies Meta<typeof SessionTimeout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
