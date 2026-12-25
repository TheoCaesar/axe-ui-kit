import {
  Component,
  DOCUMENT,
  type ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  COMBOBOX_CREATE_VALUE,
  DEFAULT_CREATE_LABEL,
  getComboboxClassName,
  getComboboxInputAttributes,
  getComboboxItems,
  getComboboxKeyAction,
  getInitialOptionIndex,
  getNextOptionIndex,
  layerStack,
  toggleListboxValue,
  type ComboboxFilter,
} from "@nexa-ui/core";
import { NexaListboxField, NexaListboxPopup } from "../listbox/listbox";
import { optionalNumber } from "../utils/floating";

/**
 * A text field that searches a list of options (autocomplete).
 *
 *   <nexa-combobox label="Country" [options]="countries" [(value)]="country" />
 *   <nexa-combobox label="Country" [options]="countries" [formControl]="country" />
 *
 * `multiple` shows chosen options as chips. For options from a server set
 * `[filter]="false"` and `loading`, and load in `(inputChange)`.
 */
@Component({
  selector: "nexa-combobox",
  imports: [NexaListboxPopup],
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <label class="nexa-input__label" [id]="ids().label" [for]="ids().input">
        {{ label() }}
        @if (field().required) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </label>
    }
    <div class="nexa-input__control" #control (mousedown)="keepFocus($event)">
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <div class="nexa-combobox__values">
        @if (multiple()) {
          @for (chip of chips(); track chip.value) {
            <span class="nexa-combobox__chip">
              <span class="nexa-combobox__chip-label">{{ chip.label }}</span>
              @if (!locked()) {
                <!-- Not in the Tab order: Backspace removes chips from the keyboard. -->
                <button
                  type="button"
                  tabindex="-1"
                  class="nexa-combobox__chip-remove"
                  [attr.aria-label]="removeLabel()(chip.label)"
                  (click)="remove(chip.value)"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  >
                    <path [attr.d]="clearPath" />
                  </svg>
                </button>
              }
            </span>
          }
        }
        <input
          #native
          type="text"
          class="nexa-input__native"
          autocomplete="off"
          [id]="attrs().id"
          [value]="text()"
          [disabled]="attrs().disabled"
          [readOnly]="attrs().readOnly"
          [attr.placeholder]="multiple() && values().length ? null : (placeholder() ?? null)"
          [attr.role]="attrs().role"
          [attr.aria-autocomplete]="attrs()['aria-autocomplete']"
          [attr.aria-haspopup]="attrs()['aria-haspopup']"
          [attr.aria-expanded]="attrs()['aria-expanded']"
          [attr.aria-controls]="attrs()['aria-controls'] ?? null"
          [attr.aria-activedescendant]="attrs()['aria-activedescendant'] ?? null"
          [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
          [attr.aria-labelledby]="groupLabel()"
          [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
          [attr.aria-invalid]="attrs()['aria-invalid'] ?? null"
          [attr.aria-required]="attrs()['aria-required'] ?? null"
          [attr.aria-busy]="attrs()['aria-busy'] ?? null"
          (input)="onInput()"
          (keydown)="onKeyDown($event)"
          (click)="onClick()"
          (blur)="onBlur()"
        />
      </div>
      @if (loading()) {
        <span class="nexa-input__spinner" aria-hidden="true"></span>
      }
      @if (clearVisible()) {
        <button type="button" class="nexa-select__clear" [attr.aria-label]="clearLabel()" (click)="clear()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path [attr.d]="clearPath" />
          </svg>
        </button>
      }
      <button
        type="button"
        tabindex="-1"
        class="nexa-select__chevron"
        [disabled]="locked()"
        [attr.aria-label]="toggleLabel()"
        [attr.aria-expanded]="open()"
        [attr.data-state]="open() ? 'open' : 'closed'"
        (click)="open() ? close() : show()"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="chevronPath" />
        </svg>
      </button>
    </div>
    @if (showError()) {
      <div class="nexa-input__footer">
        <p class="nexa-input__error" [id]="ids().error">{{ errorText() }}</p>
      </div>
    } @else if (helperText()) {
      <div class="nexa-input__footer">
        <p class="nexa-input__helper" [id]="ids().helper">{{ helperText() }}</p>
      </div>
    }
    @if (name()) {
      @for (value of values(); track value) {
        <input type="hidden" [name]="name()" [value]="value" [disabled]="field().disabled" />
      }
    }
    @if (open()) {
      <nexa-listbox-popup
        [baseId]="baseId"
        [anchor]="control"
        [options]="items()"
        [values]="values()"
        [activeIndex]="activeIndex()"
        [multiple]="multiple()"
        [size]="field().size"
        [matchTriggerWidth]="matchTriggerWidth()"
        [status]="loading() ? loadingText() : items().length === 0 ? emptyText() : null"
        [query]="query() ?? ''"
        [optionTemplate]="optionTemplate()?.template"
        [labelledBy]="label() ? ids().label : undefined"
        [label]="ariaLabel()"
        [floating]="floatingOptions()"
        (activeChange)="wantedIndex.set($event)"
        (choose)="choose($event)"
        (dismiss)="close()"
      />
    }
  `,
})
export class NexaCombobox extends NexaListboxField {
  readonly placeholder = input<string>();
  /** "contains" (default), "startsWith", your own test, or `false` when a server filters. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- so a test can take the app's own option type
  readonly filter = input<ComboboxFilter<any>>();
  /** Show at most this many options. Use it for lists of thousands. */
  readonly limit = input(undefined, { transform: optionalNumber });
  /** Offer to add the typed text as a new option. */
  readonly creatable = input(false, { transform: booleanAttribute });
  /** Text of the "Create …" row. */
  readonly createLabel = input(DEFAULT_CREATE_LABEL);
  /** Highlight the first match while typing, so Enter chooses it. */
  readonly autoHighlight = input(true, { transform: booleanAttribute });
  /** Leave chosen options out of the list. */
  readonly hideSelected = input(false, { transform: booleanAttribute });
  /** Open the list on a click in the field. */
  readonly openOnClick = input(true, { transform: booleanAttribute });
  readonly emptyText = input("No results");
  /** Accessible name of the chevron button. */
  readonly toggleLabel = input("Show options");
  /** Accessible name of the × on a chip. */
  readonly removeLabel = input((label: string) => `Remove ${label}`);

  /** The text while typing, and "" when the search ends. Load options here. */
  readonly inputChange = output<string>();
  /** With `creatable`: the new text, before it becomes the value. */
  readonly optionCreate = output<string>();

  /** What the user is typing; null when not searching. */
  protected readonly query = signal<string | null>(null);
  /** The highlighted row; null picks one by itself (see activeIndex). */
  protected readonly wantedIndex = signal<number | null>(null);
  /** Labels of chosen options, for when a server search no longer returns them. */
  private readonly knownLabels = signal<Record<string, string>>({});
  private readonly document = inject(DOCUMENT);
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>("native");

  protected readonly chips = computed(() =>
    this.values().map((value) => ({
      value,
      label: this.options().find((o) => o.value === value)?.label ?? this.knownLabels()[value] ?? value,
    })),
  );
  protected readonly text = computed(
    () => this.query() ?? (this.multiple() ? "" : (this.chips()[0]?.label ?? "")),
  );
  protected readonly items = computed(() =>
    getComboboxItems({
      options: this.options(),
      query: this.query() ?? "",
      filter: this.filter(),
      limit: this.limit(),
      values: this.values(),
      hideSelected: this.hideSelected(),
      creatable: this.creatable(),
      createLabel: this.createLabel(),
    }),
  );
  protected readonly activeIndex = computed(() => {
    const wanted = this.wantedIndex();
    if (wanted !== null) return Math.min(wanted, this.items().length - 1);
    return this.query() && this.autoHighlight() ? getInitialOptionIndex(this.items(), [], "first") : -1;
  });
  protected readonly className = computed(() => getComboboxClassName(this.field()));
  protected readonly attrs = computed(() =>
    getComboboxInputAttributes(
      this.field(),
      this.baseId,
      this.ids(),
      { open: this.open(), activeIndex: this.activeIndex() },
      this.parts(),
    ),
  );

  focus(): void {
    this.native().nativeElement.focus();
  }

  show(focus: "selected" | "last" = "selected"): void {
    if (this.locked()) return;
    const values = this.values();
    const start = focus === "last" || values.length > 0;
    this.wantedIndex.set(start ? getInitialOptionIndex(this.items(), values, focus) : null);
    this.open.set(true);
  }

  close(): void {
    this.open.set(false);
    this.endSearch();
  }

  clear(): void {
    this.setValues([]);
    this.endSearch();
    this.focus();
  }

  protected remove(value: string): void {
    this.setValues(this.values().filter((v) => v !== value));
  }

  private endSearch(): void {
    if (this.query()) this.inputChange.emit("");
    this.query.set(null);
    this.wantedIndex.set(null);
  }

  protected choose(index: number): void {
    const option = this.items()[index];
    if (!option || option.disabled) return;
    const multiple = this.multiple();
    const searched = !!this.query();
    const created = option.value === COMBOBOX_CREATE_VALUE;
    const text = this.text().trim();
    const next = created ? { value: text, label: text } : option;
    if (created) this.optionCreate.emit(text);
    this.knownLabels.update((known) => ({ ...known, [next.value]: next.label }));
    this.setValues(toggleListboxValue(this.values(), next.value, { multiple, max: this.maxSelected() }));
    this.endSearch();
    if (this.closeOnSelect() ?? !multiple) this.open.set(false);
    else if (!searched) this.wantedIndex.set(index);
  }

  protected onInput(): void {
    const typed = this.native().nativeElement.value;
    this.query.set(typed);
    this.wantedIndex.set(null);
    this.open.set(true);
    this.inputChange.emit(typed);
    // Deleting all the text also removes the value.
    if (!this.multiple() && typed === "") this.setValues([]);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    const action = getComboboxKeyAction(event, {
      open: this.open(),
      activeIndex: this.activeIndex(),
      text: this.text(),
      multiple: this.multiple(),
      hasValue: this.values().length > 0,
      clearable: this.clearable(),
    });
    if (!action) return;
    if (action.type === "leave") {
      // Right now, not after the update: a dialog around it handles this same key press.
      layerStack.remove(this.baseId);
      this.close();
      return;
    }
    event.preventDefault();
    if (action.type === "open") this.show(action.focus);
    else if (action.type === "move")
      this.wantedIndex.set(getNextOptionIndex(this.items(), this.activeIndex(), action.move));
    else if (action.type === "choose") this.choose(this.activeIndex());
    else if (action.type === "removeLast") this.setValues(this.values().slice(0, -1));
    else this.clear();
  }

  protected onClick(): void {
    if (this.locked() || this.open()) return;
    const input = this.native().nativeElement;
    // Select the chosen text, so typing replaces it.
    if (this.query() === null && input.selectionStart === input.selectionEnd) input.select();
    if (this.openOnClick()) this.show();
  }

  /** For buttons inside the box: keeps focus in the text field. */
  protected keepFocus(event: MouseEvent): void {
    if (event.target === this.native().nativeElement) return;
    event.preventDefault();
    this.focus();
  }

  protected onBlur(): void {
    // Switching to another window also blurs, but the element stays active.
    if (this.document.activeElement === this.native().nativeElement) return;
    this.close();
    this.onTouched();
  }
}
