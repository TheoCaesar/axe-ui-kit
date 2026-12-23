import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  ElementRef,
  TemplateRef,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from "@angular/core";
import {
  TREE_ARROW_ICON_PATH,
  TREE_CHECK_ICON_PATH,
  TREE_LABELS,
  TREE_MIXED_ICON_PATH,
  addLoadedTreeItems,
  filterTree,
  findTreeNodeByText,
  getAllTreeItems,
  getTreeCheckState,
  getTreeClassName,
  getTreeItemAttributes,
  getTreeKeyAction,
  getTreeMatchParents,
  getTreeNodes,
  getTreeTabStop,
  resolveTreeOptions,
  selectTreeItem,
  splitMatch,
  toggleTreeCheck,
  type TreeExpandTrigger,
  type TreeItemInput,
  type TreeLabels,
  type TreeLoaded,
  type TreeNode,
  type TreePressModifiers,
  type TreeSelection,
  type TreeSize,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** Typing stops being one word after this pause, in ms. */
const TYPING_PAUSE = 600;

/** Draws the text of a row: `<ng-template nexaTreeItem let-item let-node="node">`. */
@Directive({ selector: "ng-template[nexaTreeItem]" })
export class NexaTreeItem {
  readonly template = inject<TemplateRef<{ $implicit: TreeItemInput; node: TreeNode }>>(TemplateRef);
}

/**
 * Rows inside rows, such as folders and files.
 *
 *   <nexa-tree-view ariaLabel="Files" [items]="files" [(expanded)]="open" (itemPress)="show($event)" />
 */
@Component({
  selector: "nexa-tree-view",
  imports: [NgTemplateOutlet, NexaPathIcon],
  host: {
    "[class]": "className()",
    // A tree without rows is not allowed.
    "[attr.role]": "rows().length > 0 ? 'tree' : 'group'",
    "[attr.aria-label]": "ariaLabel() ?? null",
    "[attr.aria-multiselectable]": "rows().length > 0 && options().selection === 'multiple' ? 'true' : null",
    "(keydown)": "onKeyDown($event)",
  },
  template: `
    @if (rows().length === 0) {
      <div class="nexa-tree__empty" role="status">{{ texts().empty }}</div>
    }
    @for (row of rows(); track row.item.value) {
      <div
        class="nexa-tree__item"
        [attr.role]="row.attrs.role"
        [attr.aria-level]="row.attrs['aria-level']"
        [attr.aria-posinset]="row.attrs['aria-posinset']"
        [attr.aria-setsize]="row.attrs['aria-setsize']"
        [attr.aria-expanded]="row.attrs['aria-expanded'] ?? null"
        [attr.aria-selected]="row.attrs['aria-selected'] ?? null"
        [attr.aria-checked]="row.attrs['aria-checked'] ?? null"
        [attr.aria-disabled]="row.attrs['aria-disabled'] ?? null"
        [attr.aria-busy]="row.attrs['aria-busy'] ?? null"
        [attr.data-value]="row.item.value"
        [attr.tabindex]="row.item.value === tabStop() ? 0 : -1"
        (focus)="active.set(row.item.value)"
        (click)="onClick($event, row.node)"
      >
        @for (guide of row.guides; track $index) {
          <span class="nexa-tree__guide"></span>
        }
        <span class="nexa-tree__toggle">
          @if (row.node.expandable) {
            <svg nexaPathIcon [d]="arrowPath" />
          }
        </span>
        @if (options().checkable) {
          <span class="nexa-tree__check">
            @if (row.checked) {
              <svg nexaPathIcon [d]="row.checked === 'indeterminate' ? mixedPath : checkPath" />
            }
          </span>
        }
        @if (row.icon; as icon) {
          <span class="nexa-tree__icon"><svg nexaPathIcon [d]="icon" /></span>
        }
        <span class="nexa-tree__text">
          @if (ownItem(); as own) {
            <ng-container
              [ngTemplateOutlet]="own.template"
              [ngTemplateOutletContext]="{ $implicit: row.item, node: row.node }"
            />
          } @else {
            @for (part of match(row.item.label); track $index) {
              @if (part.match) {
                <mark class="nexa-tree__match">{{ part.text }}</mark>
              } @else {
                <span>{{ part.text }}</span>
              }
            }
            @if (row.item.description) {
              <span class="nexa-tree__description">{{ row.item.description }}</span>
            }
          }
          @if (row.failed) {
            <span class="nexa-tree__error">{{ texts().loadError }}</span>
          }
          @if (row.loading) {
            <span class="nexa-tree__hidden">{{ texts().loading }}</span>
          }
        </span>
      </div>
    }
  `,
})
export class NexaTreeView {
  readonly items = input.required<readonly TreeItemInput[]>();
  readonly size = input<TreeSize>();
  /** Lines that show which rows belong together. */
  readonly guides = input(false, { transform: booleanAttribute });
  /** "single", or "none" with `checkable`. */
  readonly selection = input<TreeSelection>();
  /** What opens a row: a press anywhere on it, or only on its arrow. */
  readonly expandOn = input<TreeExpandTrigger>();
  /** A box in front of every row. */
  readonly checkable = input(false, { transform: booleanAttribute });
  /** Ticking a row also ticks everything inside it. */
  readonly cascade = input(true, { transform: booleanAttribute });
  /** Shows only the rows with this text, and opens the rows around them. */
  readonly query = input("");
  /** Fetches the rows inside a `lazy` row, the first time it opens. */
  readonly loadChildren = input<(item: TreeItemInput) => Promise<readonly TreeItemInput[]>>();
  /** Texts, for translation. */
  readonly labels = input<Partial<TreeLabels>>({});
  readonly ariaLabel = input<string>();

  /** Values of the open rows. Supports `[(expanded)]`. */
  readonly expanded = model<readonly string[]>([]);
  /** Values of the selected rows. A list, also with one selection. Supports `[(selected)]`. */
  readonly selected = model<readonly string[]>([]);
  /** Values of the ticked rows, with `checkable`. Supports `[(checked)]`. */
  readonly checked = model<readonly string[]>([]);
  /** A row was clicked, or Enter was pressed on it. */
  readonly itemPress = output<TreeItemInput>();

  protected readonly ownItem = contentChild(NexaTreeItem);
  protected readonly arrowPath = TREE_ARROW_ICON_PATH;
  protected readonly checkPath = TREE_CHECK_ICON_PATH;
  protected readonly mixedPath = TREE_MIXED_ICON_PATH;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly active = signal<string | null>(null);
  private readonly loaded = signal<TreeLoaded>({});
  private readonly failed = signal<readonly string[]>([]);
  /** Rows closed by hand during a search, which opens everything that matches. */
  private readonly closed = signal<{ query: string; values: readonly string[] }>({ query: "", values: [] });
  private readonly requested = new Set<string>();
  private anchor: string | null = null;
  private typed = { text: "", time: 0 };

  protected readonly options = computed(() =>
    resolveTreeOptions({
      size: this.size(),
      guides: this.guides(),
      selection: this.selection(),
      expandOn: this.expandOn(),
      checkable: this.checkable(),
      cascade: this.cascade(),
    }),
  );
  protected readonly className = computed(() => getTreeClassName(this.options()));
  protected readonly texts = computed(() => ({ ...TREE_LABELS, ...this.labels() }));

  private readonly all = computed(() => addLoadedTreeItems(this.items(), this.loaded()));
  private readonly originals = computed(
    () => new Map(getAllTreeItems(this.all()).map((item) => [item.value, item])),
  );
  private readonly closedNow = computed(() =>
    this.closed().query === this.query() ? this.closed().values : [],
  );
  private readonly nodes = computed(() => {
    const open = new Set([...this.expanded(), ...getTreeMatchParents(this.all(), this.query())]);
    for (const value of this.closedNow()) open.delete(value);
    return getTreeNodes(filterTree(this.all(), this.query()), open);
  });
  protected readonly tabStop = computed(() => getTreeTabStop(this.nodes(), this.active(), this.selected()));
  protected readonly rows = computed(() => {
    const { checkable, cascade, selection } = this.options();
    const ticked = new Set(this.checked());
    const selected = this.selected();
    return this.nodes().map((node) => {
      const { item } = node;
      const checked = checkable
        ? getTreeCheckState(this.originals().get(item.value) ?? item, ticked, cascade)
        : undefined;
      const failed = this.failed().includes(item.value);
      const loading = node.expanded && !item.children && !failed;
      return {
        node,
        item,
        checked,
        failed,
        loading,
        icon: (node.expanded && item.openIcon) || item.icon,
        guides: Array.from({ length: node.level - 1 }),
        attrs: getTreeItemAttributes(node, {
          selected: selected.includes(item.value),
          checked,
          selection,
          loading,
        }),
      };
    });
  });

  constructor() {
    effect(() => {
      const load = this.loadChildren();
      const waiting = this.rows().filter((row) => row.loading);
      if (load) untracked(() => waiting.forEach((row) => void this.load(row.item, load)));
    });
  }

  private async load(
    item: TreeItemInput,
    load: (item: TreeItemInput) => Promise<readonly TreeItemInput[]>,
  ): Promise<void> {
    if (this.requested.has(item.value)) return;
    this.requested.add(item.value);
    try {
      const children = await load(item);
      this.loaded.update((now) => ({ ...now, [item.value]: children }));
      // What is inside a ticked row is ticked too.
      if (this.cascade() && this.checked().includes(item.value))
        this.checked.update((now) => [
          ...now,
          ...children.filter((child) => !child.disabled).map((child) => child.value),
        ]);
    } catch {
      this.failed.update((now) => [...now, item.value]);
      this.expanded.update((now) => now.filter((value) => value !== item.value));
    } finally {
      this.requested.delete(item.value);
    }
  }

  protected match(label: string) {
    return splitMatch(label, this.query());
  }

  private focusRow(value: string): void {
    this.active.set(value);
    const rows = Array.from(this.host.children) as HTMLElement[];
    rows.find((row) => row.dataset["value"] === value)?.focus();
  }

  private setOpen(values: readonly string[], open: boolean): void {
    if (values.length === 0) return;
    if (open) {
      this.failed.update((now) => now.filter((value) => !values.includes(value)));
      this.expanded.update((now) => [...new Set([...now, ...values])]);
    } else this.expanded.update((now) => now.filter((value) => !values.includes(value)));
    if (!this.query()) return;
    const closed = this.closedNow();
    this.closed.set({
      query: this.query(),
      values: open ? closed.filter((value) => !values.includes(value)) : [...closed, ...values],
    });
  }

  private select(value: string, modifiers?: TreePressModifiers): void {
    const { selection } = this.options();
    this.selected.set(
      selectTreeItem(this.nodes(), this.selected(), value, selection, modifiers, this.anchor),
    );
    if (!modifiers?.range) this.anchor = value;
  }

  private tick(value: string): void {
    this.checked.set(toggleTreeCheck(this.all(), this.checked(), value, this.cascade()));
  }

  private press(node: TreeNode, modifiers: TreePressModifiers = {}): void {
    const { item } = node;
    const { checkable, selection, expandOn } = this.options();
    const ticks = checkable && selection === "none";
    if (!item.disabled) {
      if (ticks) this.tick(item.value);
      else this.select(item.value, modifiers);
    }
    if (selection === "multiple" && (modifiers.range || modifiers.toggle)) return;
    if (node.expandable && expandOn === "row" && (!ticks || item.disabled))
      this.setOpen([item.value], !node.expanded);
    if (!item.disabled) this.itemPress.emit(item);
  }

  protected onClick(event: MouseEvent, node: TreeNode): void {
    const target = event.target as Element;
    // A button or link in your own row does its own work.
    if (target.closest("a, button, input, select, textarea")) return;
    const { value } = node.item;
    this.active.set(value);
    if (node.expandable && target.closest(".nexa-tree__toggle")) this.setOpen([value], !node.expanded);
    else if (target.closest(".nexa-tree__check")) this.tick(value);
    else this.press(node, { toggle: event.ctrlKey || event.metaKey, range: event.shiftKey });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const nodes = this.nodes();
    const node = nodes.find((other) => other.item.value === target.dataset["value"]);
    if (event.defaultPrevented || target.parentElement !== this.host || !node) return;
    const { selection, checkable } = this.options();
    const action = getTreeKeyAction(event, nodes, node.item.value, {
      rtl: getComputedStyle(this.host).direction === "rtl",
      multiple: selection === "multiple",
    });
    if (!action) return;
    event.preventDefault();
    switch (action.type) {
      case "focus":
        this.focusRow(action.value);
        if (action.range) {
          this.anchor ??= node.item.value;
          this.select(action.value, { range: true });
        }
        break;
      case "expand":
        this.setOpen(action.values, true);
        break;
      case "collapse":
        this.setOpen([action.value], false);
        break;
      case "toggle":
        if (checkable) this.tick(action.value);
        else if (selection === "none") this.press(node);
        else this.select(action.value, { toggle: !action.range, range: action.range });
        break;
      case "press":
        this.press(node);
        break;
      case "selectAll":
        this.selected.set(nodes.filter((other) => !other.item.disabled).map((other) => other.item.value));
        break;
      case "type": {
        const { text, time } = this.typed;
        const next = (event.timeStamp - time < TYPING_PAUSE ? text : "") + action.key;
        this.typed = { text: next, time: event.timeStamp };
        const found = findTreeNodeByText(nodes, next, node.item.value);
        if (found !== undefined) this.focusRow(found);
      }
    }
  }
}

export const NEXA_TREE_VIEW = [NexaTreeView, NexaTreeItem] as const;
