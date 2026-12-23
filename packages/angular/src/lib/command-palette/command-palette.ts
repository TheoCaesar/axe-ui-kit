import { NgTemplateOutlet } from "@angular/common";
import {
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  Directive,
  type ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  COMMAND_BACK_ICON_PATH,
  COMMAND_DIALOG_CLASS,
  COMMAND_HOTKEY,
  COMMAND_LABELS,
  COMMAND_MORE_ICON_PATH,
  COMMAND_SEARCH_ICON_PATH,
  createId,
  cx,
  formatShortcut,
  getCommandClassName,
  getCommandItems,
  getCommandKeyAction,
  getCommandPage,
  getDialogClassName,
  getDialogOverlayClassName,
  getListboxId,
  getNextOptionIndex,
  getOptionId,
  groupOptions,
  isApplePlatform,
  isModifiedClick,
  matchesShortcut,
  scrollOptionIntoView,
  splitMatch,
  type CommandFilter,
  type CommandItemInput,
  type CommandLabels,
  type CommandSize,
  type DialogOptions,
} from "@nexa-ui/core";
import { NexaDialogBase } from "../dialog/dialog";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** Shows a keyboard shortcut the way the user's computer writes it: `<nexa-shortcut-keys keys="mod+k" />`. */
@Component({
  selector: "nexa-shortcut-keys",
  host: { class: "nexa-command__keys" },
  template: `
    @for (key of parts(); track $index) {
      <kbd class="nexa-command__key">{{ key }}</kbd>
    }
  `,
})
export class NexaShortcutKeys {
  /** Such as "mod+k". "mod" is ⌘ on a Mac and Ctrl elsewhere. */
  readonly keys = input.required<string>();
  protected readonly parts = computed(() => formatShortcut(this.keys(), isApplePlatform()));
}

/** Draws the text of an item: `<ng-template nexaCommandItem let-item let-query="query">`. */
@Directive({ selector: "ng-template[nexaCommandItem]" })
export class NexaCommandItem {
  readonly template = inject<TemplateRef<{ $implicit: CommandItemInput; query: string }>>(TemplateRef);
}

/** Your own content below the list: `<ng-template nexaCommandFooter>`. Leave it empty for nothing. */
@Directive({ selector: "ng-template[nexaCommandFooter]" })
export class NexaCommandFooter {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** What `(itemSelect)` sends. */
export interface CommandSelectEvent {
  item: CommandItemInput;
  event: MouseEvent;
}

/** The search field and its list, to put in the page. `nexa-command-palette` shows it in a dialog. */
@Component({
  selector: "nexa-command-menu",
  imports: [NgTemplateOutlet, NexaPathIcon, NexaShortcutKeys],
  host: { "[class]": "className()" },
  template: `
    <div class="nexa-command__search">
      @if (page().parent; as parent) {
        <button
          type="button"
          class="nexa-command__back"
          [attr.aria-label]="texts().back + ': ' + parent.label"
          (click)="goBack()"
        >
          <svg nexaPathIcon [d]="backPath" />
          <span>{{ parent.label }}</span>
        </button>
      } @else {
        <svg nexaPathIcon [d]="searchPath" />
      }
      <input
        #field
        class="nexa-command__input"
        type="text"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        [attr.aria-controls]="listId"
        [attr.aria-activedescendant]="activeId()"
        [attr.aria-label]="name()"
        [attr.placeholder]="page().parent ? page().parent!.placeholder : texts().placeholder"
        autocomplete="off"
        autocorrect="off"
        spellcheck="false"
        enterkeyhint="go"
        data-autofocus
        [value]="query()"
        (input)="search(field.value)"
        (keydown)="onKeyDown($event)"
      />
    </div>
    <!-- Focus stays in the field. -->
    <div
      #list
      class="nexa-command__list"
      role="listbox"
      [id]="listId"
      [attr.aria-label]="name()"
      [attr.aria-busy]="loading() ? 'true' : null"
      (mousedown)="$event.preventDefault()"
    >
      <ng-template #row let-item>
        @if (item.icon) {
          <svg nexaPathIcon [d]="item.icon" />
        }
        <span class="nexa-command__text">
          @if (itemTemplate() ?? ownItem()?.template; as own) {
            <ng-container
              [ngTemplateOutlet]="own"
              [ngTemplateOutletContext]="{ $implicit: item, query: query() }"
            />
          } @else {
            @for (part of match(item.label); track $index) {
              @if (part.match) {
                <mark class="nexa-command__match">{{ part.text }}</mark>
              } @else {
                <span>{{ part.text }}</span>
              }
            }
            @if (item.description) {
              <span class="nexa-command__description">{{ item.description }}</span>
            }
          }
        </span>
        @if (item.shortcut) {
          <nexa-shortcut-keys [keys]="item.shortcut" />
        }
        @if (item.items) {
          <svg nexaPathIcon class="nexa-command__more" [d]="morePath" />
        }
      </ng-template>
      @for (group of groups(); track group.label ?? "") {
        <div
          class="nexa-command__group"
          [attr.role]="group.label === undefined ? 'presentation' : 'group'"
          [attr.aria-labelledby]="group.label === undefined ? null : baseId + '-heading-' + $index"
        >
          @if (group.label !== undefined) {
            <div class="nexa-command__heading" role="presentation" [id]="baseId + '-heading-' + $index">
              {{ group.label }}
            </div>
          }
          @for (entry of group.items; track entry.option.value) {
            @if (entry.option.href !== undefined && !entry.option.disabled) {
              <a
                class="nexa-command__item"
                role="option"
                tabindex="-1"
                [attr.href]="entry.option.href"
                [id]="optionId(entry.index)"
                [attr.aria-selected]="entry.index === activeIndex()"
                [attr.data-active]="entry.index === activeIndex() ? '' : null"
                (pointermove)="onPointerMove($event, entry.option)"
                (click)="choose(entry.option, $event)"
              >
                <ng-container
                  [ngTemplateOutlet]="row"
                  [ngTemplateOutletContext]="{ $implicit: entry.option }"
                />
              </a>
            } @else {
              <div
                class="nexa-command__item"
                role="option"
                [id]="optionId(entry.index)"
                [attr.aria-selected]="entry.index === activeIndex()"
                [attr.aria-disabled]="entry.option.disabled ? 'true' : null"
                [attr.data-active]="entry.index === activeIndex() ? '' : null"
                (pointermove)="onPointerMove($event, entry.option)"
                (click)="choose(entry.option, $event)"
              >
                <ng-container
                  [ngTemplateOutlet]="row"
                  [ngTemplateOutletContext]="{ $implicit: entry.option }"
                />
              </div>
            }
          }
        </div>
      }
    </div>
    <div class="nexa-command__status" role="status">{{ status() }}</div>
    @if (footerTemplate() ?? ownFooter()?.template; as own) {
      <div class="nexa-command__footer"><ng-container [ngTemplateOutlet]="own" /></div>
    } @else {
      <div class="nexa-command__footer">
        <span class="nexa-command__hint">
          <nexa-shortcut-keys keys="arrowup+arrowdown" /> {{ texts().navigate }}
        </span>
        <span class="nexa-command__hint"><nexa-shortcut-keys keys="enter" /> {{ texts().select }}</span>
      </div>
    }
  `,
})
export class NexaCommandMenu {
  readonly items = input.required<readonly CommandItemInput[]>();
  readonly size = input<CommandSize>();
  /** The arrow keys go round from the last item to the first. */
  readonly loop = input(true, { transform: booleanAttribute });
  /** Your own score per item, or `false` when the items are filtered already. */
  readonly filter = input<CommandFilter>();
  /** Show at most this many. */
  readonly limit = input(undefined, { transform: optionalNumber });
  readonly loading = input(false, { transform: booleanAttribute });
  /** Texts, for translation. */
  readonly labels = input<Partial<CommandLabels>>({});
  /** @internal The palette passes its templates on through these. */
  readonly itemTemplate = input<TemplateRef<{ $implicit: CommandItemInput; query: string }>>();
  /** @internal */
  readonly footerTemplate = input<TemplateRef<unknown>>();

  /** Text of the search field. Supports `[(query)]`. */
  readonly query = model("");
  /** An item was chosen, with the mouse or with Enter. */
  readonly itemSelect = output<CommandSelectEvent>();

  protected readonly ownItem = contentChild(NexaCommandItem);
  protected readonly ownFooter = contentChild(NexaCommandFooter);
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>("field");
  private readonly list = viewChild.required<ElementRef<HTMLElement>>("list");
  private readonly document = inject(DOCUMENT);
  private readonly changes = inject(ChangeDetectorRef);

  protected readonly baseId = createId("nexa-command");
  protected readonly listId = getListboxId(this.baseId);
  protected readonly searchPath = COMMAND_SEARCH_ICON_PATH;
  protected readonly backPath = COMMAND_BACK_ICON_PATH;
  protected readonly morePath = COMMAND_MORE_ICON_PATH;

  private readonly path = signal<readonly string[]>([]);
  /** The highlighted item, by value: it stays the same one when the list changes under it. */
  private readonly active = signal<string | null>(null);
  private byPointer = false;

  protected readonly className = computed(() => getCommandClassName({ size: this.size() }));
  protected readonly texts = computed(() => ({ ...COMMAND_LABELS, ...this.labels() }));
  protected readonly page = computed(() => getCommandPage(this.items(), this.path()));
  protected readonly name = computed(() => this.page().parent?.label ?? this.texts().title);
  protected readonly shown = computed(() =>
    getCommandItems(this.page().items, this.query(), this.filter(), this.limit()),
  );
  protected readonly groups = computed(() => groupOptions(this.shown()));
  protected readonly activeIndex = computed(() => {
    const found = this.shown().findIndex((item) => item.value === this.active() && !item.disabled);
    return found === -1 ? getNextOptionIndex(this.shown(), -1, "first") : found;
  });
  protected readonly activeId = computed(() =>
    this.activeIndex() === -1 ? null : this.optionId(this.activeIndex()),
  );
  protected readonly status = computed(() =>
    this.loading() ? this.texts().loading : this.shown().length === 0 ? this.texts().empty : "",
  );

  constructor() {
    afterRenderEffect(() => {
      const index = this.activeIndex();
      this.shown();
      const list = this.list().nativeElement;
      const option = this.document.getElementById(this.optionId(index));
      if (this.byPointer) this.byPointer = false;
      else if (index <= 0) list.scrollTop = 0;
      else if (option) scrollOptionIntoView(list, option);
    });
  }

  protected optionId(index: number): string {
    return getOptionId(this.baseId, index);
  }

  protected match(label: string) {
    return splitMatch(label, this.query());
  }

  protected search(text: string): void {
    this.query.set(text);
    this.active.set(null);
  }

  private goTo(path: readonly string[]): void {
    this.path.set(path);
    this.search("");
    this.field().nativeElement.focus();
  }

  protected goBack(): void {
    const path = this.path();
    this.goTo(path.slice(0, -1));
    this.active.set(path[path.length - 1] ?? null);
  }

  protected onPointerMove(event: PointerEvent, item: CommandItemInput): void {
    // Scrolling with the keyboard moves rows under a mouse that stands still.
    const still = event.movementX === 0 && event.movementY === 0;
    if (still || item.disabled || this.shown()[this.activeIndex()] === item) return;
    this.byPointer = true;
    this.active.set(item.value);
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const action = getCommandKeyAction(event, { query: this.query(), nested: this.path().length > 0 });
    if (!action) return;
    event.preventDefault();
    if (action.type === "back") this.goBack();
    else if (action.type === "move") {
      const next = getNextOptionIndex(this.shown(), this.activeIndex(), action.move, this.loop());
      this.active.set(this.shown()[next]?.value ?? null);
    } else {
      // After typing fast the list on the screen can be one step behind.
      this.changes.detectChanges();
      this.document.getElementById(this.optionId(this.activeIndex()))?.click();
    }
  }

  protected choose(item: CommandItemInput, event: MouseEvent): void {
    if (item.disabled) {
      event.preventDefault();
      return;
    }
    if (item.items) {
      event.preventDefault();
      this.goTo([...this.path(), item.value]);
      return;
    }
    // Ctrl+click opens a link in a new tab; that is the browser's work.
    if (item.href !== undefined && isModifiedClick(event)) return;
    item.onSelect?.();
    this.itemSelect.emit({ item, event });
  }
}

/**
 * A search field with actions and pages, over the page. Opens with Ctrl+K (⌘K on a Mac).
 *
 *   <nexa-command-palette [items]="commands" (itemSelect)="run($event.item)" />
 */
@Component({
  selector: "nexa-command-palette",
  imports: [NexaCommandMenu],
  providers: [{ provide: NexaDialogBase, useExisting: forwardRef(() => NexaCommandPalette) }],
  host: { "(document:keydown)": "onHotkey($event)" },
  template: `
    @if (open()) {
      <div
        #overlay
        [class]="overlayClassName()"
        (pointerdown)="onOverlayPointerDown($event)"
        (click)="onOverlayClick($event)"
      >
        <div
          #panel
          [class]="panelClassName()"
          [id]="attrs().id"
          [attr.role]="attrs().role"
          [attr.tabindex]="attrs().tabIndex"
          [attr.aria-modal]="attrs()['aria-modal'] ?? null"
          [attr.aria-label]="ariaLabel() ?? title()"
          [attr.data-state]="attrs()['data-state']"
        >
          <nexa-command-menu
            [items]="items()"
            [size]="size()"
            [loop]="loop()"
            [filter]="filter()"
            [limit]="limit()"
            [loading]="loading()"
            [labels]="labels()"
            [itemTemplate]="ownItem()?.template"
            [footerTemplate]="ownFooter()?.template"
            [(query)]="query"
            (itemSelect)="onItemSelect($event)"
          />
        </div>
      </div>
    }
  `,
})
export class NexaCommandPalette extends NexaDialogBase {
  readonly items = input.required<readonly CommandItemInput[]>();
  readonly size = input<CommandSize>();
  /** The arrow keys go round from the last item to the first. */
  readonly loop = input(true, { transform: booleanAttribute });
  /** Your own score per item, or `false` when the items are filtered already. */
  readonly filter = input<CommandFilter>();
  /** Show at most this many. */
  readonly limit = input(undefined, { transform: optionalNumber });
  readonly loading = input(false, { transform: booleanAttribute });
  /** Texts, for translation. */
  readonly labels = input<Partial<CommandLabels>>({});
  /** Keys that open and close it. "mod" is ⌘ on a Mac and Ctrl elsewhere. `null` for none. */
  readonly hotkey = input<string | null>(COMMAND_HOTKEY);
  /** Close after choosing. An item can differ with `keepOpen`. */
  readonly closeOnSelect = input(true, { transform: booleanAttribute });

  /** Text of the search field. Supports `[(query)]`. */
  readonly query = model("");
  /** An item was chosen, with the mouse or with Enter. */
  readonly itemSelect = output<CommandSelectEvent>();

  protected readonly ownItem = contentChild(NexaCommandItem);
  protected readonly ownFooter = contentChild(NexaCommandFooter);
  protected readonly title = computed(() => this.labels().title ?? COMMAND_LABELS.title);
  protected readonly options = computed<DialogOptions>(() => ({
    placement: "top",
    modal: this.modal(),
    closeOnEscape: this.closeOnEscape(),
    closeOnBackdropClick: this.closeOnBackdropClick(),
  }));
  protected readonly overlayClassName = computed(() => getDialogOverlayClassName(this.options()));
  protected readonly panelClassName = computed(() =>
    cx(getDialogClassName(this.options()), COMMAND_DIALOG_CLASS),
  );

  /** Closes the palette. The next time it opens with an empty search field. */
  override close(result?: unknown): void {
    super.close(result);
    this.query.set("");
  }

  protected onHotkey(event: KeyboardEvent): void {
    const keys = this.hotkey();
    if (!keys || event.defaultPrevented || !matchesShortcut(event, keys)) return;
    event.preventDefault();
    this.toggle();
  }

  protected onItemSelect(selected: CommandSelectEvent): void {
    this.itemSelect.emit(selected);
    if (this.closeOnSelect() && !selected.item.keepOpen) this.close(selected.item.value);
  }
}

/** Everything needed for a command palette, for one `imports` entry. */
export const NEXA_COMMAND_PALETTE = [
  NexaCommandPalette,
  NexaCommandMenu,
  NexaCommandItem,
  NexaCommandFooter,
  NexaShortcutKeys,
] as const;
