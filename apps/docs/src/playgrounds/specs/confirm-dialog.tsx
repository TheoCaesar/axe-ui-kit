import { CONFIRM_DIALOG_COLORS } from "@nexa-ui/core";
import { Button, ConfirmDialog } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    title: text("Delete this project?", "confirmTitle"),
    description: text("You can't get it back."),
    phrase: text("acme"),
    color: oneOf(CONFIRM_DIALOG_COLORS, "danger"),
    ignoreCase: bool(),
  },
  always: ["title", "description", "phrase"],
  render: (props) => (
    <ConfirmDialog
      {...props}
      labels={{ confirm: "Delete" }}
      trigger={<Button color="danger">Delete</Button>}
    />
  ),
  react: (a) => `<ConfirmDialog${a}
  labels={{ confirm: "Delete" }}
  onConfirm={() => deleteProject()}
  trigger={<Button color="danger">Delete</Button>}
/>`,
  angular: (a) => `<button nexaButton color="danger" [nexaConfirmDialogTrigger]="dialog">Delete</button>
<nexa-confirm-dialog #dialog${a}
  [labels]="{ confirm: 'Delete' }"
  [action]="deleteProject"
/>`,
} satisfies PlaygroundSpec;
