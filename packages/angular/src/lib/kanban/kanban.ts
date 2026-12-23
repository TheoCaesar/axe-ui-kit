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
  KANBAN_ADD_ICON_PATH,
  KANBAN_GRIP_ICON_PATH,
  KANBAN_LABELS,
  attachKanban,
  canDragKanban,
  createId,
  describeKanbanDrag,
  getKanbanClassName,
  getKanbanDraft,
  getKanbanFocusTarget,
  getKanbanKeyTarget,
  getKanbanLabelClassName,
  getKanbanLimitState,
  getKanbanTabStop,
  moveKanbanDrag,
  startKanbanDrag,
  type KanbanCanDrop,
  type KanbanCardInput,
  type KanbanColumnInput,
  type KanbanDrag,
  type KanbanKind,
  type KanbanLabels,
  type KanbanMove,
  type KanbanOptions,
  type KanbanPosition,
  type KanbanSize,
  type KanbanVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** A number is px. */
function toLength(value: number | string | undefined): string | undefined {
  return typeof value === "number" || (value && !Number.isNaN(Number(value))) ? `${value}px` : value;
}

/** Draws the inside of a card: `<ng-template nexaKanbanCard let-card let-column="column">`. */
@Directive({ selector: "ng-template[nexaKanbanCard]" })
export class NexaKanbanCard {
  readonly template =
    inject<TemplateRef<{ $implicit: KanbanCardInput; column: KanbanColumnInput }>>(TemplateRef);
}

/** The end of a column's header, such as a menu: `<ng-template nexaKanbanActions let-column>`. */
@Directive({ selector: "ng-template[nexaKanbanActions]" })
export class NexaKanbanActions {
  readonly template = inject<TemplateRef<{ $implicit: KanbanColumnInput }>>(TemplateRef);
}

/** What `(cardPress)` sends. */
export interface KanbanCardPressEvent {
  card: KanbanCardInput;
  column: KanbanColumnInput;
}

/**
 * Columns with cards that you drag from one to the other.
 *
 *   <nexa-kanban ariaLabel="Tasks" [(columns)]="columns" />
 */
@Component({
  selector: "nexa-kanban",
  imports: [NgTemplateOutlet, NexaPathIcon],
  host: {
    role: "group",
    "[class]": "className()",
    "[style.--nexa-kanban-column-width]": "columnWidth()",
    "[style.--nexa-kanban-height]": "height()",
    "[attr.aria-label]": "ariaLabel() ?? null",
  },
  template: `
    @for (column of draft(); track column.value) {
      <section
        class="nexa-kanban__column"
        [attr.aria-labelledby]="baseId + '-' + column.value"
        [attr.data-kanban-column]="column.value"
        [attr.data-dragging]="dragState('column', column.value)"
        [attr.data-refused]="drag()?.refused === column.value ? '' : null"
      >
        <header
          class="nexa-kanban__header"
          data-kanban-header
          [attr.data-movable]="canDrag('column', column.value) ? '' : null"
        >
          @if (canDrag("column", column.value)) {
            <button
              type="button"
              class="nexa-kanban__grip"
              data-kanban-grip
              [attr.aria-label]="texts().moveColumn(column.title)"
              [attr.aria-describedby]="baseId + '-help'"
              (keydown)="onDragKey($event)"
              (click)="onGripClick($event, column)"
            >
              <svg nexaPathIcon [d]="gripPath" />
            </button>
          }
          @if (column.color) {
            <span [class]="'nexa-kanban__dot nexa-kanban__dot--' + column.color" aria-hidden="true"></span>
          }
          <h3 class="nexa-kanban__title" [id]="baseId + '-' + column.value">{{ column.title }}</h3>
          <span class="nexa-kanban__count" aria-hidden="true" [attr.data-limit]="limitState(column)">
            {{ column.cards.length }}{{ column.limit === undefined ? "" : " / " + column.limit }}
          </span>
          <span class="nexa-kanban__hidden">{{ texts().count(column.cards.length, column.limit) }}</span>
          @if (ownActions(); as own) {
            <div class="nexa-kanban__actions">
              <ng-container
                [ngTemplateOutlet]="own.template"
                [ngTemplateOutletContext]="{ $implicit: column }"
              />
            </div>
          }
        </header>
        <ul class="nexa-kanban__cards" data-kanban-list [attr.aria-labelledby]="baseId + '-' + column.value">
          @for (card of column.cards; track card.value) {
            @let movable = canDrag("card", card.value);
            @let usable = movable || pressable();
            <li>
              <!-- Your own card can have buttons, and those can't be inside a button. -->
              <div
                class="nexa-kanban__card"
                [attr.data-kanban-card]="card.value"
                [attr.data-movable]="movable ? '' : null"
                [attr.data-pressable]="pressable() ? '' : null"
                [attr.data-dragging]="dragState('card', card.value)"
                [attr.role]="usable ? (ownCard() ? 'group' : 'button') : null"
                [attr.aria-label]="usable && ownCard() ? card.title : null"
                [attr.aria-roledescription]="movable ? texts().cardRole : null"
                [attr.aria-describedby]="movable ? baseId + '-help' : null"
                [attr.tabindex]="!usable ? null : card.value === tabStop() ? 0 : -1"
                (focusin)="active.set(card.value)"
                (keydown)="onCardKey($event, card, column)"
                (click)="onCardClick($event, card, column)"
              >
                @if (ownCard(); as own) {
                  <ng-container
                    [ngTemplateOutlet]="own.template"
                    [ngTemplateOutletContext]="{ $implicit: card, column }"
                  />
                } @else {
                  <span class="nexa-kanban__card-title">{{ card.title }}</span>
                  @if (card.description) {
                    <span class="nexa-kanban__card-description">{{ card.description }}</span>
                  }
                  @if (card.labels?.length) {
                    <span class="nexa-kanban__labels">
                      @for (label of card.labels; track label.text) {
                        <span [class]="labelClass(label)">{{ label.text }}</span>
                      }
                    </span>
                  }
                }
              </div>
            </li>
          } @empty {
            <li class="nexa-kanban__empty">{{ texts().empty }}</li>
          }
        </ul>
        @if (addable() && !readOnly() && !column.disabled) {
          <button type="button" class="nexa-kanban__add" (click)="cardAdd.emit(column)">
            <svg nexaPathIcon [d]="addPath" />{{ texts().addCard }}
          </button>
        }
      </section>
    }
    <p class="nexa-kanban__hidden" [id]="baseId + '-help'">{{ texts().instructions }}</p>
    <div class="nexa-kanban__hidden" role="status" aria-live="assertive">{{ status() }}</div>
  `,
})
export class NexaKanban {
  /** The columns with their cards. Supports `[(columns)]`. */
  readonly columns = model<readonly KanbanColumnInput[]>([]);
  readonly size = input<KanbanSize>();
  /** The look of the columns. */
  readonly variant = input<KanbanVariant>();
  /** The columns can be moved too. */
  readonly reorderColumns = input(false, { transform: booleanAttribute });
  /** Refuse cards in a column that is full, instead of only showing it. */
  readonly enforceLimits = input(false, { transform: booleanAttribute });
  /** Only look, nothing moves. */
  readonly readOnly = input(false, { transform: booleanAttribute });
  /** Your own rule: may this card go into that column? */
  readonly canDrop = input<KanbanCanDrop>();
  /** Cards can be clicked: listen to `(cardPress)`. */
  readonly pressable = input(false, { transform: booleanAttribute });
  /** An "Add card" button below every column: listen to `(cardAdd)`. */
  readonly addable = input(false, { transform: booleanAttribute });
  readonly columnWidth = input(undefined, { transform: toLength });
  /** Height of the board. Long columns then scroll by themselves. */
  readonly height = input(undefined, { transform: toLength });
  /** Texts, for translation. */
  readonly labels = input<Partial<KanbanLabels>>({});
  readonly ariaLabel = input<string>();

  /** Something was dropped in another place: only what moved, handy for a server. */
  readonly itemMove = output<KanbanMove>();
  /** A card was clicked, or Enter was pressed on it. Needs `pressable`. */
  readonly cardPress = output<KanbanCardPressEvent>();
  /** "Add card" was pressed. Needs `addable`. */
  readonly cardAdd = output<KanbanColumnInput>();

  protected readonly ownCard = contentChild(NexaKanbanCard);
  protected readonly ownActions = contentChild(NexaKanbanActions);
  protected readonly baseId = createId("nexa-kanban");
  protected readonly gripPath = KANBAN_GRIP_ICON_PATH;
  protected readonly addPath = KANBAN_ADD_ICON_PATH;
  protected readonly limitState = getKanbanLimitState;
  protected readonly labelClass = getKanbanLabelClassName;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly options = computed<KanbanOptions>(() => ({
    size: this.size(),
    variant: this.variant(),
    reorderColumns: this.reorderColumns(),
    enforceLimits: this.enforceLimits(),
    readOnly: this.readOnly(),
  }));
  private readonly rules = computed(() => ({
    enforceLimits: this.enforceLimits(),
    canDrop: this.canDrop(),
  }));
  protected readonly className = computed(() => getKanbanClassName(this.options()));
  protected readonly texts = computed(() => ({ ...KANBAN_LABELS, ...this.labels() }));

  protected readonly drag = signal<KanbanDrag | null>(null);
  protected readonly status = signal("");
  protected readonly active = signal<string | null>(null);
  protected readonly draft = computed(() => getKanbanDraft(this.columns(), this.drag()));
  protected readonly tabStop = computed(() => getKanbanTabStop(this.draft(), this.active()));

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(
        attachKanban(this.host, doc as Document & { defaultView: Window }, {
          canDrag: (kind, value) => this.canDrag(kind, value),
          onStart: (kind, value) => this.start(kind, value, false),
          onMove: (to) => this.move(to),
          onEnd: (drop) => this.end(drop),
          isRtl: () => this.isRtl(),
        }),
      ),
    );
  }

  private isRtl(): boolean {
    return getComputedStyle(this.host).direction === "rtl";
  }

  protected canDrag(kind: KanbanKind, value: string): boolean {
    return canDragKanban(this.columns(), kind, value, this.options());
  }

  protected dragState(kind: KanbanKind, value: string): "keyboard" | "pointer" | null {
    const drag = this.drag();
    if (drag?.kind !== kind || drag.value !== value) return null;
    return drag.keyboard ? "keyboard" : "pointer";
  }

  private start(kind: KanbanKind, value: string, keyboard: boolean): void {
    const next = this.canDrag(kind, value) ? startKanbanDrag(this.columns(), kind, value, keyboard) : null;
    if (!next) return;
    this.drag.set(next);
    if (kind === "card") this.active.set(value);
    this.status.set(this.texts().picked(describeKanbanDrag(this.columns(), next)));
  }

  private move(to: KanbanPosition): void {
    const now = this.drag();
    if (!now) return;
    const next = moveKanbanDrag(this.columns(), now, to, this.rules());
    if (next === now) return;
    if (next.to !== now.to) this.status.set(this.texts().moved(describeKanbanDrag(this.columns(), next)));
    this.drag.set(next);
    if (next.keyboard) this.refocus(next);
  }

  private end(drop: boolean, refocus = true): void {
    const now = this.drag();
    if (!now) return;
    const { kind, value, from, to } = now;
    const columns = this.columns();
    this.drag.set(null);
    if (now.keyboard && refocus) this.refocus(now);
    this.status.set(
      drop
        ? this.texts().dropped(describeKanbanDrag(columns, now))
        : this.texts().cancelled(describeKanbanDrag(columns, now, from)),
    );
    if (!drop || (from.column === to.column && from.index === to.index)) return;
    this.columns.set(getKanbanDraft(columns, now));
    this.itemMove.emit({ kind, value, from, to });
  }

  /** After the next render: a card in another column is a new element. */
  private refocus({ kind, value }: { kind: KanbanKind; value: string }): void {
    afterNextRender(
      () => {
        if (kind === "card") {
          this.focusCard(value);
          return;
        }
        const columns = Array.from(this.host.querySelectorAll<HTMLElement>("[data-kanban-column]"));
        const column = columns.find((element) => element.dataset["kanbanColumn"] === value);
        column?.querySelector<HTMLElement>("[data-kanban-grip]")?.focus();
      },
      { injector: this.injector },
    );
  }

  private focusCard(value: string): void {
    const cards = Array.from(this.host.querySelectorAll<HTMLElement>("[data-kanban-card]"));
    cards.find((card) => card.dataset["kanbanCard"] === value)?.focus();
  }

  /** Keys while something is picked up with the keyboard. */
  protected onDragKey(event: KeyboardEvent): void {
    this.handleDragKey(event);
  }

  /** True when the key was for what is picked up. */
  private handleDragKey(event: KeyboardEvent): boolean {
    const now = this.drag();
    if (!now?.keyboard) return false;
    if (event.key === "Tab") {
      // Walking away is cancelling.
      this.end(false, false);
      return true;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      this.end(false);
    } else {
      const to = getKanbanKeyTarget(this.columns(), now, event.key, this.rules(), this.isRtl());
      if (to) this.move(to);
      else if (!event.key.startsWith("Arrow") && event.key !== "Home" && event.key !== "End") return false;
    }
    event.preventDefault();
    return true;
  }

  protected onGripClick(event: MouseEvent, column: KanbanColumnInput): void {
    // Enter and Space also click, without a mouse button.
    if (event.detail !== 0) return;
    if (this.drag()) this.end(true);
    else this.start("column", column.value, true);
  }

  protected onCardClick(event: MouseEvent, card: KanbanCardInput, column: KanbanColumnInput): void {
    const control = (event.target as Element).closest("a, button, input, select, textarea");
    if (!control && this.pressable()) this.cardPress.emit({ card, column });
  }

  protected onCardKey(event: KeyboardEvent, card: KanbanCardInput, column: KanbanColumnInput): void {
    // A field in your own card keeps its keys.
    if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
    if (this.handleDragKey(event)) return;
    const isSpace = event.key === " ";
    if (isSpace || event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      if (this.drag()) this.end(true);
      else if (!isSpace && this.pressable()) this.cardPress.emit({ card, column });
      else this.start("card", card.value, true);
      return;
    }
    const next = getKanbanFocusTarget(this.columns(), card.value, event.key, this.isRtl());
    if (next === null) return;
    event.preventDefault();
    this.focusCard(next);
  }
}

export const NEXA_KANBAN = [NexaKanban, NexaKanbanCard, NexaKanbanActions] as const;
