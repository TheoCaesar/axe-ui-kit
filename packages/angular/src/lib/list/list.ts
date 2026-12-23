import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
} from "@angular/core";
import { NgTemplateOutlet } from "@angular/common";
import {
  LIST_CHEVRON_ICON_PATH,
  createId,
  getListClassName,
  getListGroupClassName,
  getListGroupIds,
  getListItemClassName,
  type ListMarker,
  type ListSize,
  type ListVariant,
} from "@nexa-ui/core";

/**
 * Rows of text, with room for icons, a second line and buttons. On an `<ol>` the rows get numbers.
 *
 *   <ul nexaList variant="outline" divided>
 *     <li nexaListItem description="Admin">
 *       <nexa-avatar nexaListStart name="Ada Lovelace" />
 *       Ada Lovelace
 *       <span nexaListEnd>2 min ago</span>
 *     </li>
 *     <li nexaListItem clickable selected (itemClick)="open()">Can be pressed</li>
 *   </ul>
 */
@Directive({ selector: "ul[nexaList], ol[nexaList]", host: { "[class]": "className()", role: "list" } })
export class NexaList {
  readonly variant = input<ListVariant>();
  readonly size = input<ListSize>();
  readonly divided = input(false, { transform: booleanAttribute });
  readonly marker = input<ListMarker>();

  private readonly ordered = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === "OL";
  protected readonly className = computed(() =>
    getListClassName(
      { variant: this.variant(), size: this.size(), divided: this.divided(), marker: this.marker() },
      this.ordered,
    ),
  );
}

/** Before the text of a row: an icon, avatar or picture. */
@Directive({ selector: "[nexaListStart]" })
export class NexaListStart {}

/** After the text, as part of the row: a date or a badge. */
@Directive({ selector: "[nexaListEnd]" })
export class NexaListEnd {}

/** A button at the end of a row. It works apart from the row. */
@Directive({ selector: "[nexaListAction]" })
export class NexaListAction {}

/** One row. Its content is the first line. */
@Component({
  selector: "li[nexaListItem]",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <ng-template #content>
      <span class="nexa-list__start"><ng-content select="[nexaListStart]" /></span>
      <span class="nexa-list__text">
        <span class="nexa-list__title"><ng-content /></span>
        @if (description()) {
          <span class="nexa-list__description">{{ description() }}</span>
        }
      </span>
      <span class="nexa-list__end"><ng-content select="[nexaListEnd]" /></span>
    </ng-template>

    @if (href() != null) {
      <!-- A link has no "disabled". Without an address it can't be followed or focused. -->
      <a
        class="nexa-list__main"
        [attr.href]="disabled() ? null : href()"
        [attr.role]="disabled() ? 'link' : null"
        [attr.aria-disabled]="disabled() ? 'true' : null"
        [attr.aria-current]="current()"
        (click)="press($event)"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </a>
    } @else if (clickable()) {
      <button
        type="button"
        class="nexa-list__main"
        [disabled]="disabled()"
        [attr.aria-current]="current()"
        (click)="press($event)"
      >
        <ng-container [ngTemplateOutlet]="content" />
      </button>
    } @else {
      <div class="nexa-list__main" [attr.aria-current]="current()">
        <ng-container [ngTemplateOutlet]="content" />
      </div>
    }
    <div class="nexa-list__action"><ng-content select="[nexaListAction]" /></div>
  `,
})
export class NexaListItem {
  /** Second line. */
  readonly description = input<string>();
  /** Makes the row a button; listen to `(itemClick)`. */
  readonly clickable = input(false, { transform: booleanAttribute });
  readonly href = input<string>();
  readonly selected = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });

  /** The row was pressed. Not sent for a `nexaListAction`. */
  readonly itemClick = output<MouseEvent>();

  protected readonly current = computed(() => (this.selected() ? "true" : null));
  protected readonly className = computed(() =>
    getListItemClassName({
      interactive: this.clickable() || this.href() != null,
      selected: this.selected(),
      disabled: this.disabled(),
    }),
  );

  protected press(event: MouseEvent): void {
    if (!this.disabled()) this.itemClick.emit(event);
  }
}

/**
 * Rows under a heading, which can be closed.
 *
 *   <nexa-list-group label="Inbox" collapsible [(open)]="open">
 *     <li nexaListItem>…</li>
 *   </nexa-list-group>
 *
 * Not an `<li>` of your own: HTML ends an `<li>` as soon as the next one starts, so the rows would fall out of it.
 */
@Component({
  selector: "nexa-list-group",
  host: { "[class]": "className()", role: "listitem" },
  template: `
    @if (collapsible()) {
      <button
        type="button"
        class="nexa-list__heading"
        [attr.aria-expanded]="isOpen()"
        [attr.aria-controls]="ids.list"
        (click)="open.set(!isOpen())"
      >
        <span class="nexa-list__heading-text" [id]="ids.heading">{{ label() }}</span>
        <span class="nexa-list__chevron">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path [attr.d]="chevronPath" />
          </svg>
        </span>
      </button>
    } @else {
      <div class="nexa-list__heading">
        <span class="nexa-list__heading-text" [id]="ids.heading">{{ label() }}</span>
      </div>
    }
    <ul
      class="nexa-list__sub"
      role="list"
      [id]="ids.list"
      [attr.aria-labelledby]="ids.heading"
      [hidden]="!isOpen()"
    >
      <ng-content />
    </ul>
  `,
})
export class NexaListGroup {
  readonly label = input.required<string>();
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** Whether the rows show. Supports `[(open)]`. */
  readonly open = model(true);

  protected readonly ids = getListGroupIds(createId("nexa-list-group"));
  protected readonly chevronPath = LIST_CHEVRON_ICON_PATH;
  protected readonly isOpen = computed(() => !this.collapsible() || this.open());
  protected readonly className = computed(() => getListGroupClassName(this.isOpen(), this.collapsible()));
}

/** Everything needed for lists, for one `imports` entry. */
export const NEXA_LIST = [
  NexaList,
  NexaListItem,
  NexaListGroup,
  NexaListStart,
  NexaListEnd,
  NexaListAction,
] as const;
