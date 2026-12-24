import {
  Component,
  type ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  CLOSE_ICON_PATH,
  COPY_ICON_PATHS,
  INLINE_EDIT_ICON_PATH,
  INLINE_EDIT_LABELS,
  createId,
  getInlineEditAction,
  getInlineEditClassName,
  type InlineEditLabels,
  type InlineEditSize,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaFormControl } from "../utils/form-control";
import { NexaPathIcon } from "../utils/icon";

/**
 * Text that turns into a field when you press it.
 *
 *   <nexa-inline-edit label="Project name" [(value)]="name" />
 *   <nexa-inline-edit label="Project name" [formControl]="name" />
 */
@Component({
  selector: "nexa-inline-edit",
  imports: [NexaButton, NexaPathIcon],
  host: {
    "[class]": "className()",
    "[attr.data-editing]": "editing() ? '' : null",
    "(keydown)": "onKeyDown($event)",
  },
  template: `
    @if (name()) {
      <input type="hidden" [name]="name()" [value]="value()" />
    }
    @if (editing()) {
      <div class="nexa-inline-edit__editor">
        @if (multiline()) {
          <textarea
            #field
            class="nexa-inline-edit__field"
            rows="3"
            [value]="draft()"
            [attr.aria-label]="label()"
            [attr.aria-invalid]="error() ? 'true' : null"
            [attr.aria-describedby]="error() ? errorId : null"
            (input)="onInput(field.value)"
            (blur)="onBlur()"
          ></textarea>
        } @else {
          <input
            #field
            type="text"
            class="nexa-inline-edit__field"
            [value]="draft()"
            [attr.aria-label]="label()"
            [attr.aria-invalid]="error() ? 'true' : null"
            [attr.aria-describedby]="error() ? errorId : null"
            (input)="onInput(field.value)"
            (blur)="onBlur()"
          />
        }
        @if (buttons()) {
          <!-- Without preventDefault the field would lose the focus, and save before "Cancel" is heard. -->
          <div
            class="nexa-inline-edit__buttons"
            (pointerdown)="$event.preventDefault()"
            (mousedown)="$event.preventDefault()"
          >
            <button nexaButton size="sm" iconOnly [attr.aria-label]="texts().save" (click)="save(true)">
              <svg nexaPathIcon [d]="icons.save" />
            </button>
            <button
              nexaButton
              size="sm"
              iconOnly
              variant="secondary"
              [attr.aria-label]="texts().cancel"
              (click)="stop(true)"
            >
              <svg nexaPathIcon [d]="icons.cancel" />
            </button>
          </div>
        }
      </div>
    } @else {
      <button
        #view
        type="button"
        class="nexa-inline-edit__view"
        [disabled]="disabled() || formDisabled()"
        (click)="start()"
      >
        <span class="nexa-visually-hidden">{{ texts().edit }} {{ label() }}:</span>{{ " "
        }}<span class="nexa-inline-edit__value" [attr.data-empty]="value() ? null : ''">{{
          value() || placeholder()
        }}</span>
        <svg nexaPathIcon [d]="icons.edit" />
      </button>
    }
    @if (error()) {
      <p class="nexa-inline-edit__error" role="alert" [id]="errorId">{{ error() }}</p>
    }
  `,
})
export class NexaInlineEdit extends NexaFormControl {
  /** What it is, for screen readers: "Project name". */
  readonly label = input.required<string>();
  /** Shown while it is empty. */
  readonly placeholder = input("Empty");
  readonly size = input<InlineEditSize>();
  /** Several lines. Enter then starts a new line, and Ctrl+Enter saves. */
  readonly multiline = input(false, { transform: booleanAttribute });
  /** The buttons to save and to cancel. */
  readonly buttons = input(true, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Return a text to say what is wrong with the value; it is then not saved. */
  readonly validate = input<(value: string) => string | null | undefined>();
  /** Saves when somebody clicks somewhere else. Otherwise that cancels. */
  readonly saveOnBlur = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** For in a form that the browser sends. */
  readonly name = input<string>();
  readonly labels = input<Partial<InlineEditLabels>>({});
  /** The text, once it is saved. Supports `[(value)]`. */
  readonly value = model("");
  readonly editingChange = output<boolean>();

  protected readonly errorId = createId("nexa-inline-edit");
  protected readonly icons = {
    edit: INLINE_EDIT_ICON_PATH,
    save: COPY_ICON_PATHS.copied,
    cancel: CLOSE_ICON_PATH,
  };
  protected readonly texts = computed(() => ({ ...INLINE_EDIT_LABELS, ...this.labels() }));
  protected readonly editing = signal(false);
  protected readonly draft = signal("");
  protected readonly error = signal<string | null>(null);
  protected readonly className = computed(() =>
    getInlineEditClassName({
      size: this.size(),
      multiline: this.multiline(),
      buttons: this.buttons(),
      fullWidth: this.fullWidth(),
    }),
  );
  private readonly field = viewChild<ElementRef<HTMLInputElement | HTMLTextAreaElement>>("field");
  private readonly view = viewChild<ElementRef<HTMLButtonElement>>("view");
  private returnFocus = false;

  constructor() {
    super();
    afterRenderEffect(() => {
      const [field, view] = [this.field()?.nativeElement, this.view()?.nativeElement];
      untracked(() => {
        if (field) {
          field.focus();
          field.select();
        } else if (this.returnFocus) view?.focus();
        this.returnFocus = false;
      });
    });
  }

  override writeValue(value: unknown): void {
    this.value.set(typeof value === "string" ? value : "");
  }

  /** Opens the field, as a press does. */
  start(): void {
    this.draft.set(this.value());
    this.editing.set(true);
    this.editingChange.emit(true);
  }

  protected onInput(value: string): void {
    this.draft.set(value);
    this.error.set(null);
  }

  protected onBlur(): void {
    // Also comes when the field goes away.
    if (!this.editing()) return;
    if (this.saveOnBlur()) this.save(false);
    else this.stop(false);
  }

  protected save(focus: boolean): void {
    if (!this.editing()) return;
    const draft = this.draft();
    const problem = this.validate()?.(draft) || null;
    this.error.set(problem);
    if (problem) return;
    if (draft !== this.value()) {
      this.value.set(draft);
      this.onChange(draft);
    }
    this.stop(focus);
  }

  protected stop(focus: boolean): void {
    this.returnFocus = focus;
    this.editing.set(false);
    this.error.set(null);
    this.onTouched();
    this.editingChange.emit(false);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.target !== this.field()?.nativeElement) return;
    const action = getInlineEditAction(event, this.multiline());
    if (!action) return;
    // Not also the "Save" of the form, or the Escape of a dialog around it.
    event.preventDefault();
    event.stopPropagation();
    if (action === "save") this.save(true);
    else this.stop(true);
  }
}
