import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  Directive,
  type ElementRef,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
  signal,
  viewChild,
} from "@angular/core";
import {
  createTypeahead,
  getInitialOptionIndex,
  getNextOptionIndex,
  getSelectClassName,
  getSelectKeyAction,
  getSelectText,
  getSelectTriggerAttributes,
  layerStack,
  sortByGroup,
  toggleListboxValue,
} from "@nexa-ui/core";
import { NexaListboxField, NexaListboxPopup } from "../listbox/listbox";
import { optionalNumber } from "../utils/floating";

/**
 * Draws the chosen options in the field your own way:
 * `<ng-template nexaSelectValue let-options>{{ options[0].label }}</ng-template>`
 */
@Directive({ selector: "ng-template[nexaSelectValue]" })
export class NexaSelectValue {
  /** @internal */
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Pick one value, or several with `multiple`.
 *
 *   <nexa-select label="Size" [options]="sizes" [(value)]="size" />
 *   <nexa-select label="Size" [options]="sizes" [formControl]="sizeControl" />
 *
 * `options` is a list of `{ value, label }`, optionally with `description`,
 * `disabled` and `group`. For long lists that need searching use
 * <nexa-combobox>. `nexaPrefix` on an element puts it before the text.
 */
@Component({
  selector: "nexa-select",
  imports: [NexaListboxPopup, NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    @if (label()) {
      <span class="nexa-input__label" [id]="ids().label" (click)="focus()">
        {{ label() }}
        @if (field().required) {
          <span class="nexa-input__required" aria-hidden="true">*</span>
        }
      </span>
    }
    <div class="nexa-input__control" #control>
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <div
        #trigger
        class="nexa-select__trigger"
        [id]="attrs().id"
        [attr.role]="attrs().role"
        [attr.tabindex]="attrs().tabIndex ?? null"
        [attr.aria-haspopup]="attrs()['aria-haspopup']"
        [attr.aria-expanded]="attrs()['aria-expanded']"
        [attr.aria-controls]="attrs()['aria-controls'] ?? null"
        [attr.aria-activedescendant]="attrs()['aria-activedescendant'] ?? null"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-labelledby]="attrs()['aria-labelledby'] ?? groupLabel()"
        [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
        [attr.aria-invalid]="attrs()['aria-invalid'] ?? null"
        [attr.aria-required]="attrs()['aria-required'] ?? null"
        [attr.aria-readonly]="attrs()['aria-readonly'] ?? null"
        [attr.aria-disabled]="attrs()['aria-disabled'] ?? null"
        [attr.aria-busy]="attrs()['aria-busy'] ?? null"
        (keydown)="onKeyDown($event)"
        (click)="open() ? close() : show()"
        (blur)="onBlur()"
      >
        @if (selected().length === 0) {
          <span class="nexa-select__placeholder">{{ placeholder() }}</span>
        } @else {
          <span class="nexa-select__value">
            @if (valueTemplate(); as custom) {
              <ng-container
                [ngTemplateOutlet]="custom.template"
                [ngTemplateOutletContext]="{ $implicit: selected() }"
              />
            } @else {
              {{ text() }}
            }
          </span>
        }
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
      <span class="nexa-select__chevron" [attr.data-state]="open() ? 'open' : 'closed'" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="chevronPath" />
        </svg>
      </span>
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
        [optionTemplate]="optionTemplate()?.template"
        [labelledBy]="label() ? ids().label : undefined"
        [label]="ariaLabel()"
        [floating]="floatingOptions()"
        (activeChange)="activeIndex.set($event)"
        (choose)="choose($event)"
        (dismiss)="close()"
      />
    }
  `,
})
export class NexaSelect extends NexaListboxField {
  readonly placeholder = input("Select…");
  /** With `multiple`: name at most this many in the field, then "& 2 more". */
  readonly maxShown = input(undefined, { transform: optionalNumber });
  /** Text for the ones that aren't named, e.g. to translate it. Default: "& 2 more". */
  readonly moreText = input<(count: number) => string>();
  /** Shown when there are no options. */
  readonly emptyText = input("No options");

  protected readonly valueTemplate = contentChild(NexaSelectValue);
  protected readonly activeIndex = signal(-1);
  private readonly typeahead = createTypeahead();
  private readonly document = inject(DOCUMENT);
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>("trigger");

  protected readonly items = computed(() => sortByGroup(this.options()));
  protected readonly selected = computed(() =>
    this.values().flatMap((value) => this.items().find((option) => option.value === value) ?? []),
  );
  protected readonly text = computed(() =>
    getSelectText(
      this.selected().map((option) => option.label),
      this.maxShown(),
      this.moreText(),
    ),
  );
  protected readonly className = computed(() => getSelectClassName(this.field()));
  protected readonly attrs = computed(() =>
    getSelectTriggerAttributes(
      this.field(),
      this.baseId,
      this.ids(),
      { open: this.open(), activeIndex: this.activeIndex() },
      this.parts(),
    ),
  );

  focus(): void {
    this.trigger().nativeElement.focus();
  }

  /** Opens the list, highlighting the chosen, first or last option. */
  show(focus?: "selected" | "first" | "last"): void {
    if (this.locked()) return;
    this.activeIndex.set(getInitialOptionIndex(this.items(), this.values(), focus));
    this.open.set(true);
  }

  close(): void {
    this.open.set(false);
  }

  clear(): void {
    this.setValues([]);
    this.focus();
  }

  protected choose(index: number): void {
    const option = this.items()[index];
    if (!option || option.disabled) return;
    this.activeIndex.set(index);
    const multiple = this.multiple();
    this.setValues(toggleListboxValue(this.values(), option.value, { multiple, max: this.maxSelected() }));
    if (this.closeOnSelect() ?? !multiple) this.close();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (event.defaultPrevented || this.locked()) return;
    const open = this.open();
    const items = this.items();
    const action = getSelectKeyAction(event, { open, typing: this.typeahead.isTyping() });
    if (!action) return;
    if (action.type === "leave") {
      if (!this.multiple() && this.activeIndex() >= 0) this.choose(this.activeIndex());
      // Right now, not after the update: a dialog around it handles this same key press.
      layerStack.remove(this.baseId);
      this.close();
      return;
    }
    event.preventDefault();
    if (action.type === "open") this.show(action.focus);
    else if (action.type === "choose") this.choose(this.activeIndex());
    else if (action.type === "move")
      this.activeIndex.set(getNextOptionIndex(items, this.activeIndex(), action.move));
    else {
      const start = open ? this.activeIndex() : getInitialOptionIndex(items, this.values());
      const found = this.typeahead.type(action.char, items, start);
      if (!open) this.show();
      if (found !== -1) this.activeIndex.set(found);
    }
  }

  protected onBlur(): void {
    // Switching to another window also blurs, but the element stays active.
    if (this.document.activeElement === this.trigger().nativeElement) return;
    this.close();
    this.onTouched();
  }
}
