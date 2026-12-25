import { CONFIRM_DIALOG_COLORS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { ConfirmDialog } from "./confirm-dialog";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));
const meta = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    title: "Delete this project?",
    description: "You can't get it back.",
    phrase: "acme",
    color: "danger",
    ignoreCase: false,
    labels: { confirm: "Delete" },
  },
  argTypes: { color: { control: "inline-radio", options: CONFIRM_DIALOG_COLORS } },
  render: function Show(args) {
    const [done, setDone] = useState("");
    return (
      <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        <ConfirmDialog
          {...args}
          trigger={<Button color="danger">Delete project</Button>}
          onConfirm={async () => {
            const result = await args.onConfirm?.();
            if (!result) setDone("The project is gone.");
            return result;
          }}
          onCancel={() => setDone("Nothing happened.")}
        />
        <span role="status">{done}</span>
      </div>
    );
  },
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Type "acme". The button works after that. */
export const TypeToConfirm: Story = {};
export const WhatWillHappen: Story = {
  args: { consequences: ["12 pages are deleted", "Your 3 teammates can't open it any more"] },
};
/** The dialog stays open while your server is busy. */
export const WaitsForTheServer: Story = { args: { onConfirm: wait } };
/** Give back a text, and the dialog shows what went wrong. */
export const TheServerSaysNo: Story = {
  args: { onConfirm: () => wait().then(() => "Somebody is still working in it.") },
};
export const OnlyAQuestion: Story = {
  args: {
    title: "Leave without saving?",
    description: "Your text is not saved yet.",
    phrase: "",
    color: "primary",
    labels: { confirm: "Leave" },
  },
};
