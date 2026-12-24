import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import {
  CHIP_CHECK_ICON_PATH,
  CHIP_REMOVE_ICON_PATH,
  attachChipGroup,
  createId,
  getChipClassName,
  getChipGroupClassName,
  getChipIds,
  getChipRemoveAttributes,
  isChipRemoveKey,
  toggleChipValue,
  type ChipColor,
  type ChipGroupOverflow,
  type ChipGroupSelection,
  type ChipShape,
  type ChipSize,
  type ChipVariant,
} from "@nexa-ui/core";

/**
 * Chips that belong together, with an optional choice. Give it an `aria-label`.
 *
 *   <nexa-chip-group aria-label="Size" selection="single" [(value)]="size">
 *     <nexa-chip value="s">Small</nexa-chip>
 *     <nexa-chip value="m">Medium</nexa-chip>
 *   </nexa-chip-group>
 *
 * When a chip is removed, keyboard focus moves to the next one.
 */
@Directive({
  selector: "nexa-chip-group",
  host: { "[class]": "className()", role: "group", tabindex: "-1" },
})
export class NexaChipGroup {
  readonly variant = input<ChipVariant>();
  readonly color = input<ChipColor>();
  readonly size = input<ChipSize>();
  readonly shape = input<ChipShape>();
  /** A thin line around all subtle chips. */
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly selection = input<ChipGroupSelection>();
  readonly allowEmpty = input(true, { transform: booleanAttribute });
  readonly overflow = input<ChipGroupOverflow>();
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The chosen values. A list, also when only one can be chosen. Supports `[(value)]`. */
  readonly value = model<readonly string[]>([]);

  protected readonly className = computed(() => getChipGroupClassName({ overflow: this.overflow() }));
  /** @internal */
  readonly selectable = computed(() => this.selection() === "single" || this.selection() === "multiple");

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // Only in the browser: there is no page to watch on the server.
    afterNextRender(() => destroyRef.onDestroy(attachChipGroup(element)));
  }

  /** @internal */
  toggle(value: string): void {
    this.value.set(
      toggleChipValue(this.value(), value, { selection: this.selection(), allowEmpty: this.allowEmpty() }),
    );
  }
}

/** Icon or avatar before the text of a chip: `<svg nexaChipStart …>`. */
@Directive({ selector: "[nexaChipStart]" })
export class NexaChipStart {}

/**
 * A small label that can be pressed, switched on or removed. Also known as a tag.
 *
 *   <nexa-chip>Design</nexa-chip>
 *   <nexa-chip clickable (chipClick)="addToCalendar()">Add to calendar</nexa-chip>
 *   <nexa-chip selectable [(selected)]="inStock">In stock</nexa-chip>
 *   <nexa-chip removable (removed)="remove(tag)">{{ tag }}</nexa-chip>
 */
@Component({
  selector: "nexa-chip",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()", "(keydown)": "onKeyDown($event)" },
  template: `
    <ng-template #content>
      @if (isSelected() && !hideCheck()) {
        <span class="nexa-chip__start" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path [attr.d]="checkPath" />
          </svg>
        </span>
      } @else {
        <span class="nexa-chip__start"><ng-content select="[nexaChipStart]" /></span>
      }
      <span class="nexa-chip__label" [id]="ids.label"><ng-content /></span>
    </ng-template>

    @if (isSelectable() || (clickable() && href() == null)) {
      <button
        type="button"
        class="nexa-chip__main"
        [disabled]="isDisabled()"
        [attr.aria-pressed]="isSelectable() ? isSelected() : null"
        (click)="press($event)"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    } @else if (href() != null) {
      <!-- A link has no "disabled". Without an address it can't be followed or focused. -->
      <a
        class="nexa-chip__main"
        [attr.href]="isDisabled() ? null : href()"
        [attr.role]="isDisabled() ? 'link' : null"
        [attr.aria-disabled]="isDisabled() ? 'true' : null"
        (click)="press($event)"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else {
      <span class="nexa-chip__main"><ng-container [ngTemplateOutlet]="content" /></span>
    }
    @if (removable()) {
      <button
        type="button"
        class="nexa-chip__remove"
        [id]="ids.remove"
        [attr.aria-label]="removeAttrs()['aria-label']"
        [attr.aria-labelledby]="removeAttrs()['aria-labelledby']"
        [disabled]="isDisabled()"
        (click)="removed.emit()"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path [attr.d]="removePath" />
        </svg>
      </button>
    }
  `,
})
export class NexaChip {
  readonly variant = input<ChipVariant>();
  readonly color = input<ChipColor>();
  readonly size = input<ChipSize>();
  readonly shape = input<ChipShape>();
  /** A thin line around a subtle chip, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Makes the chip a button; listen to `(chipClick)`. */
  readonly clickable = input(false, { transform: booleanAttribute });
  readonly href = input<string>();
  readonly selectable = input(false, { transform: booleanAttribute });
  /** Whether it is on. Supports `[(selected)]`. */
  readonly selected = model(false);
  readonly hideCheck = input(false, { transform: booleanAttribute });
  /** Shows a × button; listen to `(removed)` and take the chip away yourself. */
  readonly removable = input(false, { transform: booleanAttribute });
  readonly removeLabel = input("Remove");
  readonly value = input<string>();

  /** The chip was pressed. Not sent for the × button. */
  readonly chipClick = output<MouseEvent>();
  /** The × was pressed, or Delete or Backspace. */
  readonly removed = output<void>();

  private readonly group = inject(NexaChipGroup, { optional: true });
  protected readonly ids = getChipIds(createId("nexa-chip"));
  protected readonly checkPath = CHIP_CHECK_ICON_PATH;
  protected readonly removePath = CHIP_REMOVE_ICON_PATH;

  private readonly inGroup = computed(() => !!this.group?.selectable() && this.value() !== undefined);
  protected readonly isSelectable = computed(() => this.inGroup() || this.selectable());
  protected readonly isSelected = computed(() =>
    this.inGroup() ? this.group!.value().includes(this.value()!) : this.selectable() && this.selected(),
  );
  protected readonly isDisabled = computed(() => this.disabled() || !!this.group?.disabled());
  protected readonly removeAttrs = computed(() => getChipRemoveAttributes(this.ids, this.removeLabel()));
  protected readonly className = computed(() =>
    getChipClassName(
      {
        variant: this.variant() ?? this.group?.variant(),
        color: this.color() ?? this.group?.color(),
        size: this.size() ?? this.group?.size(),
        shape: this.shape() ?? this.group?.shape(),
        bordered: this.bordered() || this.group?.bordered(),
        disabled: this.isDisabled(),
      },
      {
        interactive: this.isSelectable() || this.clickable() || this.href() != null,
        selected: this.isSelected(),
        removable: this.removable(),
      },
    ),
  );

  protected press(event: MouseEvent): void {
    if (this.isDisabled()) return;
    this.chipClick.emit(event);
    if (event.defaultPrevented) return;
    if (this.inGroup()) this.group!.toggle(this.value()!);
    else if (this.selectable()) this.selected.set(!this.selected());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (!this.removable() || this.isDisabled() || !isChipRemoveKey(event.key)) return;
    event.preventDefault();
    this.removed.emit();
  }
}

/** Everything needed for chips, for one `imports` entry. */
export const NEXA_CHIP = [NexaChip, NexaChipGroup, NexaChipStart] as const;
