import { Component, computed, signal } from "@angular/core";
import { getToday, type CalendarEventInput, type EventCalendarSlot } from "@nexa-ui/core";
import {
  NEXA_DIALOG,
  NexaButton,
  NexaDatePicker,
  NexaEventCalendar,
  NexaInput,
  NexaTimePicker,
} from "@nexa-ui/angular";

const today = getToday();

@Component({
  selector: "demo-event-calendar-add-and-edit",
  imports: [NEXA_DIALOG, NexaButton, NexaDatePicker, NexaEventCalendar, NexaInput, NexaTimePicker],
  template: `
    <div class="demo-stack">
      <nexa-event-calendar
        view="week"
        height="24rem"
        [events]="events()"
        addable
        (eventAdd)="addNew($event)"
        pressable
        (eventPress)="draft.set($event)"
      />
      <span role="status">{{ last() }}</span>

      <nexa-dialog size="sm" [open]="!!draft()" (openChange)="$event || draft.set(null)">
        <h2 nexaDialogTitle>{{ draft()?.value ? "Edit event" : "New event" }}</h2>
        <form nexaDialogBody id="event-form" style="display: grid; gap: 1rem" (submit)="save($event)">
          <nexa-input
            label="Title"
            fullWidth
            [value]="draft()?.title ?? ''"
            (valueChange)="change({ title: $event })"
          />
          <nexa-date-picker
            label="Date"
            fullWidth
            [value]="date()"
            (valueChange)="setStart($event, time())"
          />
          <nexa-time-picker
            label="Time"
            helperText="Leave empty for the whole day"
            fullWidth
            clearable
            [step]="15"
            [value]="time()"
            (valueChange)="setStart(date(), $event)"
          />
        </form>
        <div nexaDialogFooter>
          @if (draft()?.value) {
            <button nexaButton variant="ghost" color="danger" (click)="remove()">Delete</button>
          }
          <button nexaButton variant="secondary" nexaDialogClose>Cancel</button>
          <button nexaButton type="submit" form="event-form">Save</button>
        </div>
      </nexa-dialog>
    </div>
  `,
})
export default class EventCalendarAddAndEditDemo {
  readonly events = signal<readonly CalendarEventInput[]>([
    { value: "sync", title: "Design sync", start: `${today}T10:00` },
    { value: "lunch", title: "Lunch", start: `${today}T12:30`, color: "warning" },
  ]);
  /** The event in the form. A new one has no `value` yet. */
  readonly draft = signal<CalendarEventInput | null>(null);
  readonly last = signal("Press an empty place, an event, or “Add event”.");
  readonly date = computed(() => this.draft()?.start.split("T")[0] ?? "");
  readonly time = computed(() => this.draft()?.start.split("T")[1] ?? null);

  addNew({ start }: EventCalendarSlot) {
    this.draft.set({ value: "", title: "", start, color: "success" });
  }

  change(part: Partial<CalendarEventInput>) {
    this.draft.update((draft) => draft && { ...draft, ...part });
  }

  setStart(date: unknown, time: string | null) {
    if (typeof date === "string") this.change({ start: time ? `${date}T${time}` : date });
  }

  save(event: Event) {
    event.preventDefault();
    const draft = this.draft();
    if (!draft) return;
    const saved = { ...draft, title: draft.title || "No title" };
    if (saved.value) this.events.update((all) => all.map((old) => (old.value === saved.value ? saved : old)));
    else this.events.update((all) => [...all, { ...saved, value: crypto.randomUUID() }]);
    this.last.set(`Saved “${saved.title}”.`);
    this.draft.set(null);
  }

  remove() {
    const draft = this.draft();
    this.events.update((all) => all.filter((old) => old.value !== draft?.value));
    this.last.set(`Deleted “${draft?.title}”.`);
    this.draft.set(null);
  }
}
