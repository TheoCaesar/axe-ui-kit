import { Component } from "@angular/core";
import { NEXA_CONFIRM_DIALOG, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-confirm-dialog-question",
  imports: [...NEXA_CONFIRM_DIALOG, NexaButton],
  template: `
    <button nexaButton variant="secondary" [nexaConfirmDialogTrigger]="dialog">Leave</button>
    <nexa-confirm-dialog
      #dialog
      confirmTitle="Leave without saving?"
      description="Your text is not saved yet."
      color="primary"
      [labels]="{ confirm: 'Leave', cancel: 'Stay' }"
      (confirmed)="answer = 'You left.'"
      (cancelled)="answer = 'You stayed.'"
    />
    <p role="status">{{ answer }}</p>
  `,
})
export default class ConfirmDialogQuestionDemo {
  answer = "";
}
