import { Component, computed, signal } from "@angular/core";
import {
  NexaAvatar,
  NexaBadge,
  NexaButton,
  NexaCheckbox,
  NexaDatePicker,
  NexaInput,
  NexaProgress,
} from "@nexa-ui/angular";

@Component({
  selector: "demo-home-task",
  imports: [NexaAvatar, NexaBadge, NexaButton, NexaCheckbox, NexaDatePicker, NexaInput, NexaProgress],
  template: `
    <div class="demo-stack">
      <div class="demo-row">
        <nexa-avatar name="Ada Lovelace" size="sm" />
        <strong>New website</strong>
        <span nexaBadge [color]="count() === 3 ? 'success' : 'info'">{{
          count() === 3 ? "Done" : "Busy"
        }}</span>
      </div>
      <nexa-progress label="Progress" [value]="count()" [max]="3" showValue />
      @for (step of steps; track step; let i = $index) {
        <nexa-checkbox [checked]="done()[i]" (checkedChange)="set(i, $event === true)">{{
          step
        }}</nexa-checkbox>
      }
      <nexa-input label="Note" placeholder="What is left?" clearable fullWidth />
      <nexa-date-picker label="Due" value="2027-01-31" fullWidth />
      <button nexaButton fullWidth>Save</button>
    </div>
  `,
})
export default class Task {
  readonly steps = ["Draw the page", "Build it", "Ship it"];
  readonly done = signal([true, true, false]);
  readonly count = computed(() => this.done().filter(Boolean).length);

  set(index: number, checked: boolean) {
    this.done.update((all) => all.map((old, i) => (i === index ? checked : old)));
  }
}
