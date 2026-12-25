import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  signal,
} from "@angular/core";
import {
  SORTABLE_DOWN_ICON_PATH,
  SORTABLE_HANDLE_ICON_PATH,
  SORTABLE_LIST_LABELS,
  SORTABLE_REMOVE_ICON_PATH,
  SORTABLE_UP_ICON_PATH,
  attachSortable,
  countSortableColumns,
  createId,
  getColumnsTemplate,
  getSortableDraft,
  getSortableKeyTarget,
  getSortableListClassName,
  moveItem,
  type SortableDrag,
  type SortableItem,
  type SortableListLabels,
  type SortableListOptions,
  type SortableMove,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { NexaSurface } from "../utils/surface";

/** Draws the inside of a row: `<ng-template nexaSortableItem let-item let-index="index">`. */
@Directive({ selector: "ng-template[nexaSortableItem]" })
export class NexaSortableItem {
  // `any`: a template can't know which type is in the list.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly template = inject<TemplateRef<{ $implicit: any; index: number }>>(TemplateRef);
}

/**
 * A list that people can put in another order: with the mouse, a finger or the keyboard.
 *
 *   <nexa-sortable-list ariaLabel="Songs" [(items)]="songs" />
 */
@Component({
  selector: "nexa-sortable-list",
  imports: [NgTemplateOutlet, NexaPathIcon],
  host: {
    tabindex: "-1",
    style: "outline: none",
    "[class]": "className()",
    "[style.--nexa-sortable-columns]": "columnsTemplate()",
  },
  template: `
    @if (draft().length === 0) {
      <p class="nexa-sortable__empty">{{ texts().empty }}</p>
    } @else if (numbered()) {
      <ol
        class="nexa-sortable__list"
        role="list"
        data-sortable-list
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
      >
        <ng-container [ngTemplateOutlet]="rows" />
      </ol>
    } @else {
      <ul
        class="nexa-sortable__list"
        role="list"
        data-sortable-list
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
      >
        <ng-container [ngTemplateOutlet]="rows" />
      </ul>
    }
    <ng-template #rows>
      @for (item of draft(); track item.value; let index = $index) {
        @let movable = canDrag(item.value);
        @let own = movable && handle() === "none";
        <li
          class="nexa-sortable__item"
          [attr.data-sortable-item]="item.value"
          [attr.data-disabled]="item.disabled ? '' : null"
          [attr.data-dragging]="dragState(item.value)"
          [attr.tabindex]="own ? 0 : null"
          [attr.aria-describedby]="own ? id + '-help' : null"
          (keydown)="own && onKeyDown($event, item)"
        >
          @if (handle() !== "none") {
            <button
              type="button"
              class="nexa-sortable__handle"
              data-sortable-handle
              [attr.aria-label]="texts().handle(item.label)"
              [attr.aria-describedby]="id + '-help'"
              [disabled]="!movable"
              (keydown)="onKeyDown($event, item)"
            >
              <svg nexaPathIcon [d]="handlePath" />
            </button>
          }
          @if (numbered()) {
            <span class="nexa-sortable__number" aria-hidden="true">{{ index + 1 }}</span>
          }
          <div class="nexa-sortable__content">
            @if (ownItem(); as own) {
              <ng-container
                [ngTemplateOutlet]="own.template"
                [ngTemplateOutletContext]="{ $implicit: item, index }"
              />
            } @else {
              <span class="nexa-sortable__label">{{ item.label }}</span>
              @if (item.description) {
                <span class="nexa-sortable__description">{{ item.description }}</span>
              }
            }
          </div>
          @if (moveButtons() && movable) {
            <span class="nexa-sortable__moves">
              @for (by of steps; track by) {
                <!-- Not disabled: the button would lose the focus at the end of the list. -->
                <button
                  type="button"
                  class="nexa-sortable__move"
                  [attr.aria-label]="(by === -1 ? texts().up : texts().down)(item.label)"
                  [attr.aria-disabled]="index + by < 0 || index + by >= draft().length || null"
                  (click)="step(item, by)"
                >
                  <svg nexaPathIcon [d]="by === -1 ? upPath : downPath" />
                </button>
              }
            </span>
          }
          @if (removable() && !disabled()) {
            <button
              type="button"
              class="nexa-sortable__remove"
              [attr.aria-label]="texts().remove(item.label)"
              (click)="remove(item, $event)"
            >
              <svg nexaPathIcon [d]="removePath" />
            </button>
          }
        </li>
      }
    </ng-template>
    <p class="nexa-visually-hidden" [id]="id + '-help'">{{ texts().instructions }}</p>
    <div class="nexa-visually-hidden" role="status" aria-live="assertive">{{ status() }}</div>
  `,
})
export class NexaSortableList<T extends SortableItem = SortableItem> extends NexaSurface {
  /** What is in the list, in order. Supports `[(items)]`. */
  readonly items = model<readonly T[]>([]);
  readonly size = input<SortableListOptions["size"]>();
  readonly layout = input<NonNullable<SortableListOptions["layout"]>>("list");
  /** Where the handle is. "none": the whole row can be dragged. */
  readonly handle = input<NonNullable<SortableListOptions["handle"]>>("start");
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows 1, 2, 3 in front. */
  readonly numbered = input(false, { transform: booleanAttribute });
  /** A × at the end of every row. */
  readonly removable = input(false, { transform: booleanAttribute });
  /** Small arrows, for people who can't drag. */
  readonly moveButtons = input(false, { transform: booleanAttribute });
  /** With layout="grid": how many next to each other. Default: as many as fit. */
  readonly columns = input(undefined, { transform: optionalNumber });
  protected readonly columnsTemplate = computed(() => getColumnsTemplate(this.columns()));
  readonly labels = input<Partial<SortableListLabels>>();
  readonly ariaLabel = input<string>();
  readonly ariaLabelledBy = input<string>();
  /** Only what moved: handy for a server. */
  readonly itemMove = output<SortableMove>();
  readonly itemRemove = output<T>();

  protected readonly steps = [-1, 1] as const;
  protected readonly handlePath = SORTABLE_HANDLE_ICON_PATH;
  protected readonly upPath = SORTABLE_UP_ICON_PATH;
  protected readonly downPath = SORTABLE_DOWN_ICON_PATH;
  protected readonly removePath = SORTABLE_REMOVE_ICON_PATH;
  protected readonly id = createId("nexa-sortable");
  protected readonly ownItem = contentChild(NexaSortableItem);
  private readonly root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly drag = signal<SortableDrag | null>(null);
  protected readonly status = signal("");

  private readonly options = computed<SortableListOptions>(() => ({
    size: this.size(),
    layout: this.layout(),
    handle: this.handle(),
    disabled: this.disabled(),
    variant: this.variant(),
    bordered: this.bordered(),
  }));
  protected readonly className = computed(() => getSortableListClassName(this.options()));
  protected readonly texts = computed(() => ({ ...SORTABLE_LIST_LABELS, ...this.labels() }));
  protected readonly draft = computed(() => getSortableDraft(this.items(), this.drag()));

  constructor() {
    super();
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(
        attachSortable(this.root, doc as Document & { defaultView: Window }, {
          getOptions: () => this.options(),
          canDrag: (value) => this.canDrag(value),
          onStart: (value) => this.start(value, false),
          onMove: (to) => this.move(to),
          onEnd: (drop) => this.end(drop),
        }),
      ),
    );
  }

  protected canDrag(value: string): boolean {
    const item = this.find(value);
    return !this.disabled() && !!item && !item.disabled;
  }
  protected dragState(value: string): "keyboard" | "pointer" | null {
    const drag = this.drag();
    return drag?.value !== value ? null : drag.keyboard ? "keyboard" : "pointer";
  }

  protected onKeyDown(event: KeyboardEvent, item: T): void {
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    const now = this.drag();
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (now) this.end(true);
      else this.start(item.value, true);
      return;
    }
    if (!now?.keyboard) return;
    if (event.key === "Tab") {
      // Walking away is cancelling.
      this.end(false, false);
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      this.end(false);
      return;
    }
    const grid = this.layout() === "grid";
    const to = getSortableKeyTarget(event.key, now.to, this.items().length, {
      layout: this.layout(),
      columns: grid ? countSortableColumns(this.root) : 1,
      rtl: getComputedStyle(this.root).direction === "rtl",
    });
    if (to === null) return;
    event.preventDefault();
    this.move(to);
  }
  protected step(item: T, by: 1 | -1): void {
    const from = this.items().findIndex((one) => one.value === item.value);
    const to = from + by;
    if (to < 0 || to >= this.items().length) return;
    this.place(item.value, from, to);
    this.status.set(this.texts().moved(item.label, to + 1, this.items().length));
    // Angular moves the row in the page, and a moved button loses the focus.
    this.refocus(item.value, `.nexa-sortable__move:nth-child(${by === -1 ? 1 : 2})`);
  }
  protected remove(item: T, event: Event): void {
    // The next row gets the focus, or else the one before it.
    const buttons = Array.from(this.root.querySelectorAll<HTMLElement>(".nexa-sortable__remove"));
    const at = buttons.indexOf(event.currentTarget as HTMLElement);
    (buttons[at + 1] ?? buttons[at - 1] ?? this.root).focus();
    this.items.set(this.items().filter((one) => one.value !== item.value));
    this.status.set(this.texts().removed(item.label));
    this.itemRemove.emit(item);
  }

  private find(value: string): T | undefined {
    return this.items().find((item) => item.value === value);
  }
  private start(value: string, keyboard: boolean): void {
    const items = this.items();
    const from = items.findIndex((item) => item.value === value);
    if (from === -1 || !this.canDrag(value)) return;
    this.drag.set({ value, from, to: from, keyboard });
    this.status.set(this.texts().picked(items[from]!.label, from + 1, items.length));
  }
  private move(to: number): void {
    const now = this.drag();
    if (!now || now.to === to) return;
    this.drag.set({ ...now, to });
    this.status.set(this.texts().moved(this.find(now.value)?.label ?? "", to + 1, this.items().length));
    if (now.keyboard) this.refocus(now.value);
  }
  private end(drop: boolean, refocus = true): void {
    const now = this.drag();
    if (!now) return;
    const { value, from, to, keyboard } = now;
    this.drag.set(null);
    if (keyboard && refocus) this.refocus(value);
    const label = this.find(value)?.label ?? "";
    this.status.set(
      drop
        ? this.texts().dropped(label, to + 1, this.items().length)
        : this.texts().cancelled(label, from + 1),
    );
    if (drop && from !== to) this.place(value, from, to);
  }
  private place(value: string, from: number, to: number): void {
    this.items.set(moveItem(this.items(), from, to));
    this.itemMove.emit({ value, from, to });
  }
  private refocus(value: string, part = "[data-sortable-handle]"): void {
    afterNextRender(
      () => {
        const rows = Array.from(this.root.querySelectorAll<HTMLElement>("[data-sortable-item]"));
        const row = rows.find((element) => element.dataset["sortableItem"] === value);
        (row?.querySelector<HTMLElement>(part) ?? row)?.focus();
      },
      { injector: this.injector },
    );
  }
}

/** Everything needed for a sortable list, for one `imports` entry. */
export const NEXA_SORTABLE_LIST = [NexaSortableList, NexaSortableItem] as const;
