import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  LISTBOX_CLEAR_ICON_PATH,
  TAGS_INPUT_LABELS,
  addTags,
  getTagFocusAfterRemove,
  getTagRejectionText,
  getTagsCountText,
  getTagsInputClassName,
  getTagsInputKeyAction,
  hasTagDelimiter,
  removeTag,
  resolveOptions,
  splitTags,
  type RejectedTag,
  type TagsInputLabels,
  type TagsInputRules,
  type TagsPosition,
} from "@nexa-ui/core";
import { FIELD_LABEL, NexaBoxField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * A field for a list of words: each one becomes a tag.
 *
 *   <nexa-tags-input label="Skills" max="5" [(value)]="skills" />
 *
 * `nexaPrefix` on an element puts it before the tags.
 */
@Component({
  selector: "nexa-tags-input",
  imports: [NexaPathIcon, NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-input__control" (click)="onControlClick($event)">
      <span class="nexa-input__prefix"><ng-content select="[nexaPrefix]" /></span>
      <div class="nexa-tags-input__items" (keydown)="onKeyDown($event)">
        @if (tagsPosition() === "inside") {
          <ng-container [ngTemplateOutlet]="tagList" />
        }
        <input
          #input
          type="text"
          autocomplete="off"
          class="nexa-input__native"
          [id]="ids().input"
          [value]="text()"
          [disabled]="native().disabled"
          [readOnly]="native().readOnly"
          [required]="native().required && value().length === 0"
          [attr.aria-invalid]="native()['aria-invalid'] ?? null"
          [attr.aria-describedby]="describedBy()"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.placeholder]="
            value().length === 0 || tagsPosition() === 'below' ? (placeholder() ?? null) : null
          "
          (input)="onInput()"
          (paste)="onPaste($event)"
          (blur)="onBlur()"
        />
      </div>
      @if (clearable() && !locked() && value().length > 0) {
        <button
          type="button"
          class="nexa-tags-input__clear"
          [attr.aria-label]="texts().clear"
          (click)="clear()"
        >
          <svg nexaPathIcon [d]="clearPath" />
        </button>
      }
    </div>
    @if (tagsPosition() === "below" && value().length > 0) {
      <div class="nexa-tags-input__items" (keydown)="onKeyDown($event)">
        <ng-container [ngTemplateOutlet]="tagList" />
      </div>
    }
    <ng-template #tagList>
      @for (tag of value(); track $index) {
        <span class="nexa-tags-input__tag">
          <span class="nexa-tags-input__tag-label">{{ tag }}</span>
          @if (!readOnly()) {
            <button
              type="button"
              class="nexa-tags-input__remove"
              tabindex="-1"
              [attr.data-index]="$index"
              [attr.aria-label]="texts().remove + ' ' + tag"
              [disabled]="native().disabled"
              (click)="remove($index)"
            >
              <svg nexaPathIcon [d]="clearPath" />
            </button>
          }
        </span>
      }
    </ng-template>
    @if (showError() || helperText() || countText() !== null) {
      <div class="nexa-input__footer">
        @if (showError()) {
          <p class="nexa-input__error" [id]="ids().error">{{ shownError() }}</p>
        } @else if (helperText()) {
          <p class="nexa-input__helper" [id]="ids().helper">{{ helperText() }}</p>
        }
        @if (countText() !== null) {
          <span class="nexa-input__count" [id]="ids().count">{{ countText() }}</span>
        }
      </div>
    }
    <span class="nexa-tags-input__status" role="status">{{ refusal() || status() }}</span>
    @if (name()) {
      @for (tag of value(); track $index) {
        <input type="hidden" [name]="name()" [value]="tag" [disabled]="native().disabled" />
      }
    }
  `,
})
export class NexaTagsInput extends NexaBoxField {
  /** Shows a × that removes all tags. */
  readonly clearable = input(false, { transform: booleanAttribute });
  /** "inside": before the text. "below": under the field, for many or long tags. */
  readonly tagsPosition = input<TagsPosition>("inside");
  /** No more than this many tags. */
  readonly max = input(undefined, { transform: optionalNumber });
  /** Characters that end a tag, next to Enter. Default: a comma. */
  readonly delimiters = input<readonly string[]>();
  /** The same tag more than once. */
  readonly allowDuplicates = input(false, { transform: booleanAttribute });
  /** Return false for a text that can't be a tag, or a text that says why. */
  readonly validate = input<(tag: string, tags: readonly string[]) => boolean | string>();
  /** Changes a tag before it is added, such as to lower case. */
  readonly transform = input<(tag: string) => string>();
  /** Make a tag of what is typed when leaving the field. Off: the text stays. */
  readonly addOnBlur = input(false, { transform: booleanAttribute });
  /** Replace texts, e.g. to translate them. */
  readonly labels = input<Partial<TagsInputLabels>>();

  /** The tags. Supports `[(value)]`. */
  readonly value = model<readonly string[]>([]);
  /** Tags that were refused, and why. A text for it is shown by itself. */
  readonly rejected = output<RejectedTag[]>();

  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly text = signal("");
  protected readonly status = signal("");
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  private readonly items = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly rules = computed<TagsInputRules>(() => ({
    max: this.max(),
    delimiters: this.delimiters(),
    allowDuplicates: this.allowDuplicates(),
    validate: this.validate(),
    transform: this.transform(),
  }));
  protected readonly texts = computed(() => resolveOptions(TAGS_INPUT_LABELS, this.labels()));
  protected readonly className = computed(() =>
    getTagsInputClassName({ ...this.field(), tagsPosition: this.tagsPosition() }),
  );
  protected readonly countText = computed(() => getTagsCountText(this.value().length, this.max()));

  focus(): void {
    this.input().nativeElement.focus();
  }

  clear(): void {
    this.status.set(this.texts().removed(this.value().join(", ")));
    this.refusal.set("");
    this.change([]);
    this.focus();
  }

  writeValue(value: unknown): void {
    this.value.set(Array.isArray(value) ? value : []);
  }

  protected override hasCount(): boolean {
    return this.countText() !== null;
  }

  protected remove(index: number): void {
    if (this.locked()) return;
    const tag = this.value()[index]!;
    const next = removeTag(this.value(), index);
    this.refusal.set("");
    this.status.set(this.texts().removed(tag));
    this.change(next);
    // The × that gets focus is only there after rendering.
    afterNextRender(() => this.focusAt(getTagFocusAfterRemove(index, next.length)), {
      injector: this.injector,
    });
  }

  protected onInput(): void {
    const text = this.input().nativeElement.value;
    if (hasTagDelimiter(text, this.delimiters())) {
      this.add(text);
      return;
    }
    this.text.set(text);
    this.refusal.set("");
  }

  protected onPaste(event: ClipboardEvent): void {
    const pasted = event.clipboardData?.getData("text") ?? "";
    if (this.locked() || splitTags(pasted, this.delimiters()).length < 2) return;
    event.preventDefault();
    this.add(this.text() + pasted);
  }

  protected onBlur(): void {
    const input = this.input().nativeElement;
    // Switching to another window also blurs, but the element stays active.
    if (input.ownerDocument.activeElement === input) return;
    if (this.addOnBlur() && this.text().trim()) this.add(this.text());
    this.onTouched();
  }

  protected onKeyDown(event: KeyboardEvent): void {
    // While choosing a word in Japanese or Chinese, Enter belongs to the keyboard.
    if (event.defaultPrevented || this.locked() || event.isComposing) return;
    const input = this.input().nativeElement;
    const items = this.items;
    const index = Number((event.target as HTMLElement).dataset["index"] ?? -1);
    const view = items.ownerDocument.defaultView;
    const action = getTagsInputKeyAction(event, {
      index,
      count: this.value().length,
      text: this.text(),
      atStart: input.selectionStart === 0 && input.selectionEnd === 0,
      rtl: view?.getComputedStyle(items).direction === "rtl",
    });
    if (!action) return;
    event.preventDefault();
    if (action.type === "add") this.add(this.text());
    else if (action.type === "remove") this.remove(index);
    else this.focusAt(action.index);
  }

  protected onControlClick(event: Event): void {
    if (!(event.target as HTMLElement).closest("button, input")) this.focus();
  }

  private focusAt(index: number): void {
    if (index === -1) this.focus();
    else this.items.querySelectorAll<HTMLElement>(".nexa-tags-input__remove")[index]?.focus();
  }

  private add(words: string): void {
    const { tags, added, rejected } = addTags(this.value(), words, this.rules());
    // One refused word stays, so it can be corrected.
    const text = rejected.length === 1 ? rejected[0]!.tag : "";
    this.text.set(text);
    // The binding only writes when `text` changes, so take the comma out here.
    this.input().nativeElement.value = text;
    this.refusal.set(getTagRejectionText(rejected, this.texts()));
    if (added.length) {
      this.status.set(this.texts().added(added.join(", ")));
      this.change(tags);
    }
    if (rejected.length) this.rejected.emit(rejected);
  }

  private change(tags: readonly string[]): void {
    this.value.set(tags);
    this.onChange(tags);
  }
}
