import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
} from "@angular/core";
import {
  attachToggleGroup,
  getToggleClassName,
  getToggleGroupAttributes,
  getToggleGroupClassName,
  getToggleGroupItemClassName,
  getToggleItemAttributes,
  toggleGroupValue,
  type ToggleColor,
  type ToggleGroupOptions,
  type ToggleGroupOrientation,
  type ToggleGroupSelection,
  type ToggleGroupVariant,
  type ToggleSize,
  type ToggleVariant,
} from "@nexa-ui/core";
import { IN_TOOLBAR } from "../toolbar/context";
import { NexaFormControl } from "../utils/form-control";

/**
 * A button that stays pressed. Give one with only an icon an `aria-label`.
 *
 *   <button nexaToggle [(pressed)]="muted">Mute</button>
 */
@Directive({
  selector: "button[nexaToggle]",
  host: {
    type: "button",
    "[class]": "className()",
    "[attr.aria-pressed]": "attrs()['aria-pressed']",
    "[attr.data-state]": "attrs()['data-state']",
    "(click)": "pressed.set(!pressed())",
  },
})
export class NexaToggle {
  readonly variant = input<ToggleVariant>();
  readonly size = input<ToggleSize>();
  readonly color = input<ToggleColor>();
  /** Supports `[(pressed)]`. */
  readonly pressed = model(false);

  protected readonly className = computed(() =>
    getToggleClassName({ variant: this.variant(), size: this.size(), color: this.color() }),
  );
  protected readonly attrs = computed(() => getToggleItemAttributes(this.pressed()));
}

/**
 * Buttons that belong together, to choose one or several. Give it an `aria-label`.
 *
 *   <nexa-toggle-group aria-label="Align" [allowEmpty]="false" [(value)]="align">
 *     <button nexaToggleItem value="left">Left</button>
 *     <button nexaToggleItem value="right">Right</button>
 *   </nexa-toggle-group>
 *
 * Also works with `[formControl]` and `[(ngModel)]`. The value is a list, also when only one can be on.
 */
@Directive({
  selector: "nexa-toggle-group",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role",
    "[attr.aria-orientation]": "attrs()['aria-orientation'] ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "(focusout)": "onTouched()",
  },
})
export class NexaToggleGroup extends NexaFormControl {
  readonly variant = input<ToggleGroupVariant>();
  readonly size = input<ToggleSize>();
  readonly color = input<ToggleColor>();
  readonly orientation = input<ToggleGroupOrientation>();
  /** "single": at most one is on. "multiple": any number. */
  readonly selection = input<ToggleGroupSelection>();
  /** May the last one be switched off? `false` with a single choice makes them radio buttons. */
  readonly allowEmpty = input(true, { transform: booleanAttribute });
  /** As wide as the space there is, with equal buttons. */
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** The arrow keys go round from the last button to the first. */
  readonly loop = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The buttons that are on. Supports `[(value)]`. */
  readonly value = model<readonly string[]>([]);

  /** @internal */
  readonly options = computed<ToggleGroupOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    color: this.color(),
    orientation: this.orientation(),
    selection: this.selection(),
    allowEmpty: this.allowEmpty(),
    fullWidth: this.fullWidth(),
    loop: this.loop(),
    disabled: this.disabled() || this.formDisabled(),
  }));
  protected readonly className = computed(() => getToggleGroupClassName(this.options()));
  protected readonly attrs = computed(() => getToggleGroupAttributes(this.options()));

  constructor() {
    super();
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // In a toolbar the arrow keys go through the whole bar.
    if (inject(IN_TOOLBAR, { optional: true })) return;
    afterNextRender(() =>
      destroyRef.onDestroy(
        attachToggleGroup(
          element,
          () => this.options(),
          () => getComputedStyle(element).direction === "rtl",
        ),
      ),
    );
  }

  override writeValue(value: unknown): void {
    this.value.set(typeof value === "string" ? [value] : Array.isArray(value) ? value : []);
  }

  /** @internal */
  toggle(item: string): void {
    const next = toggleGroupValue(this.value(), item, this.options());
    if (next === this.value()) return;
    this.value.set(next);
    this.onChange(next);
  }
}

/** One button of a `nexa-toggle-group`. Give one with only an icon an `aria-label`. */
@Directive({
  selector: "button[nexaToggleItem]",
  host: {
    type: "button",
    "[class]": "className()",
    "[disabled]": "disabled() || !!group.options().disabled",
    "[attr.role]": "attrs().role ?? null",
    "[attr.aria-checked]": "attrs()['aria-checked'] ?? null",
    "[attr.aria-pressed]": "attrs()['aria-pressed'] ?? null",
    "[attr.data-state]": "attrs()['data-state']",
    "(click)": "group.toggle(value())",
  },
})
export class NexaToggleItem {
  protected readonly group = inject(NexaToggleGroup);
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly className = computed(() => getToggleGroupItemClassName(this.group.options()));
  protected readonly attrs = computed(() =>
    getToggleItemAttributes(this.group.value().includes(this.value()), this.group.options()),
  );
}

/** Everything needed for toggles, for one `imports` entry. */
export const NEXA_TOGGLE_GROUP = [NexaToggle, NexaToggleGroup, NexaToggleItem] as const;
