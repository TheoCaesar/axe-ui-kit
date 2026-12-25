import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { CONFIRM_DIALOG_COLORS } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { show } from "../finance/finance-story";
import { NEXA_CONFIRM_DIALOG } from "./confirm-dialog";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1000));
const meta: Meta = {
  title: "Components/ConfirmDialog",
  args: {
    confirmTitle: "Delete this project?",
    description: "You can't get it back.",
    phrase: "acme",
    color: "danger",
    ignoreCase: false,
    labels: { confirm: "Delete" },
  },
  argTypes: { color: { control: "inline-radio", options: CONFIRM_DIALOG_COLORS } },
  render: show("nexa-confirm-dialog", {
    imports: [NexaButton, ...NEXA_CONFIRM_DIALOG],
    around: "display: grid; gap: 12px; justify-items: center",
    before: '<button nexaButton color="danger" [nexaConfirmDialogTrigger]="dialog">Delete project</button>',
    more: `#dialog (confirmed)="done = 'The project is gone.'" (cancelled)="done = 'Nothing happened.'"`,
    after: '<span role="status">{{ done }}</span>',
    props: () => ({ done: "" }),
  }),
};
export default meta;
type Story = StoryObj;

/** Type "acme". The button works after that. */
export const TypeToConfirm: Story = {};
export const WhatWillHappen: Story = {
  args: { consequences: ["12 pages are deleted", "Your 3 teammates can't open it any more"] },
};
/** The dialog stays open while your server is busy. */
export const WaitsForTheServer: Story = { args: { action: wait } };
/** Give back a text, and the dialog shows what went wrong. */
export const TheServerSaysNo: Story = {
  args: { action: () => wait().then(() => "Somebody is still working in it.") },
};
export const OnlyAQuestion: Story = {
  args: {
    confirmTitle: "Leave without saving?",
    description: "Your text is not saved yet.",
    phrase: "",
    color: "primary",
    labels: { confirm: "Leave" },
  },
};
