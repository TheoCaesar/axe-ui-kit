import { NgTemplateOutlet } from "@angular/common";
import type { ElementRef, TemplateRef } from "@angular/core";
import {
  Component,
  DestroyRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChildren,
  inject,
  input,
  model,
  output,
  viewChild,
} from "@angular/core";
import {
  SPLITTER_LABELS,
  attachSplitter,
  createId,
  getInitialSplitterSizes,
  getSplitterClassName,
  getSplitterKeyMove,
  getSplitterLimits,
  getSplitterSeparatorAttributes,
  isSplitterCollapsed,
  measureSplitter,
  moveSplitterByKey,
  readSplitterSizes,
  toggleSplitterPanel,
  writeSplitterSizes,
  type SplitterLabels,
  type SplitterLength,
  type SplitterOptions,
  type SplitterPanelOptions,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/** `min="20"` is 20 percent, `min="180px"` stays a text. */
function toLength(value: SplitterLength | undefined): SplitterLength | undefined {
  return typeof value === "string" && value !== "" && !Number.isNaN(Number(value))
    ? Number(value)
    : value || undefined;
}

/** One panel of a nexa-splitter. It has to be a direct child. */
@Component({
  selector: "nexa-splitter-panel",
  template: `<ng-template #content><ng-content /></ng-template>`,
})
export class NexaSplitterPanel {
  /** What is in it, such as "Files". Names the line after it for screen readers. */
  readonly label = input<string>();
  /** In percent. */
  readonly defaultSize = input(undefined, { transform: optionalNumber });
  /** A number is percent, "180px" is pixels. */
  readonly min = input(undefined, { transform: toLength });
  readonly max = input(undefined, { transform: toLength });
  /** Can be closed: pull it nearly shut, or press Enter on the line. */
  readonly collapsible = input(false, { transform: booleanAttribute });
  /** What is left of it when closed. */
  readonly collapsedSize = input(undefined, { transform: optionalNumber });
  /** Extra class for the panel. */
  readonly panelClass = input<string>();

  /** @internal */
  readonly content = viewChild.required<TemplateRef<unknown>>("content");
  /** @internal */
  readonly rules = computed<SplitterPanelOptions>(() => ({
    defaultSize: this.defaultSize(),
    min: this.min(),
    max: this.max(),
    collapsible: this.collapsible(),
    collapsedSize: this.collapsedSize(),
  }));
}

/**
 * Panels with a line between them that people can move. It fills its parent, so give that a height.
 *
 *   <nexa-splitter storageKey="mail">
 *     <nexa-splitter-panel label="Folders" defaultSize="25" min="180px" collapsible>…</nexa-splitter-panel>
 *     <nexa-splitter-panel>…</nexa-splitter-panel>
 *   </nexa-splitter>
 */
@Component({
  selector: "nexa-splitter",
  imports: [NgTemplateOutlet],
  host: { "[class]": "className()" },
  template: `
    <div class="nexa-splitter__panels" #box>
      @for (view of views(); track view.panel) {
        <div
          [class]="'nexa-splitter__panel ' + (view.panel.panelClass() ?? '')"
          [id]="view.id"
          [attr.data-collapsed]="view.collapsed"
          [style.--nexa-splitter-size]="view.size"
          [style.min-width]="view.minWidth"
          [style.max-width]="view.maxWidth"
          [style.min-height]="view.minHeight"
          [style.max-height]="view.maxHeight"
        >
          <ng-container [ngTemplateOutlet]="view.panel.content()" />
        </div>
        @if (!$last) {
          <div
            class="nexa-splitter__separator"
            [attr.role]="view.line.role"
            [attr.aria-orientation]="view.line['aria-orientation']"
            [attr.aria-valuenow]="view.line['aria-valuenow']"
            [attr.aria-valuemin]="view.line['aria-valuemin']"
            [attr.aria-valuemax]="view.line['aria-valuemax']"
            [attr.aria-disabled]="view.line['aria-disabled'] ?? null"
            [attr.tabindex]="view.line.tabIndex"
            [attr.data-splitter-separator]="view.line['data-splitter-separator']"
            [attr.aria-label]="texts().resize(view.panel.label() ?? '')"
            [attr.aria-controls]="view.id"
            (keydown)="onKeyDown($event, $index)"
            (dblclick)="reset()"
          >
            <span class="nexa-splitter__grip" aria-hidden="true"></span>
          </div>
        }
      }
    </div>
  `,
})
export class NexaSplitter {
  /** "horizontal": next to each other. */
  readonly orientation = input<NonNullable<SplitterOptions["orientation"]>>("horizontal");
  /** The look of the line. */
  readonly handle = input<SplitterOptions["handle"]>();
  /** Narrower than this, the panels are below each other and the lines are gone. */
  readonly stackBelow = input<SplitterOptions["stackBelow"]>();
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Remembers the sizes in this browser, under this name. */
  readonly storageKey = input<string>();
  readonly labels = input<Partial<SplitterLabels>>();
  /** Sizes in percent, one per panel. Together 100. Supports `[(sizes)]`. */
  readonly sizes = model<readonly number[]>([]);
  /** Once, when somebody lets go. */
  readonly resizeEnd = output<readonly number[]>();

  private readonly panels = contentChildren(NexaSplitterPanel);
  private readonly box = viewChild.required<ElementRef<HTMLElement>>("box");
  private readonly baseId = createId("nexa-splitter");
  protected readonly texts = computed(() => ({ ...SPLITTER_LABELS, ...this.labels() }));
  private readonly options = computed<SplitterOptions>(() => ({
    orientation: this.orientation(),
    handle: this.handle(),
    stackBelow: this.stackBelow(),
    bordered: this.bordered(),
    disabled: this.disabled(),
  }));
  protected readonly className = computed(() => getSplitterClassName(this.options()));
  private readonly rules = computed(() => this.panels().map((panel) => panel.rules()));
  private readonly initial = computed(() => getInitialSplitterSizes(this.rules()));
  /** Another number of panels: start again. */
  private readonly shown = computed(() =>
    this.sizes().length === this.panels().length ? this.sizes() : this.initial(),
  );
  /** The last sizes while everything was open. */
  private restore: readonly number[] | null = null;

  protected readonly views = computed(() =>
    this.panels().map((panel, index) => {
      const rules = panel.rules();
      const size = this.shown()[index]!;
      const shut = !!rules.collapsible && size <= Number(rules.collapsedSize ?? 0) + 0.01;
      const wide = this.orientation() === "horizontal";
      // Pixels stay pixels when the window gets smaller.
      const min = typeof rules.min === "string" && !shut ? rules.min : null;
      const max = typeof rules.max === "string" ? rules.max : null;
      return {
        panel,
        size,
        id: `${this.baseId}-${index}`,
        collapsed: shut ? (size === 0 ? "empty" : "") : null,
        minWidth: wide ? min : null,
        maxWidth: wide ? max : null,
        minHeight: wide ? null : min,
        maxHeight: wide ? null : max,
        line: getSplitterSeparatorAttributes(index, size, this.options(), rules),
      };
    }),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const stored = readSplitterSizes(this.storageKey(), this.panels().length);
      if (stored) this.sizes.set(stored);
      destroyRef.onDestroy(
        attachSplitter(this.box().nativeElement, {
          getOptions: () => this.options(),
          getPanels: () => this.rules(),
          getSizes: () => this.shown(),
          setSizes: (next) => this.sizes.set(next),
          isRtl: () => this.isRtl(),
          onResizeStart: () => this.remember(),
          onResizeEnd: () => this.save(this.shown()),
        }),
      );
    });
  }

  protected onKeyDown(event: KeyboardEvent, index: number): void {
    if (this.disabled() || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const move = getSplitterKeyMove(event, { orientation: this.orientation(), rtl: this.isRtl() });
    if (move === null) return;
    event.preventDefault();
    const sizes = this.shown();
    const limits = this.remember();
    const next =
      move === "toggle"
        ? toggleSplitterPanel(sizes, limits, index, this.restore ?? this.initial())
        : moveSplitterByKey(sizes, limits, index, move);
    if (next.every((size, i) => size === sizes[i])) return;
    this.sizes.set(next);
    this.save(next);
  }
  protected reset(): void {
    if (this.disabled()) return;
    this.sizes.set(this.initial());
    this.save(this.initial());
  }

  private isRtl(): boolean {
    return getComputedStyle(this.box().nativeElement).direction === "rtl";
  }
  private save(sizes: readonly number[]): void {
    writeSplitterSizes(this.storageKey(), sizes);
    this.resizeEnd.emit(sizes);
  }
  private remember() {
    const limits = getSplitterLimits(
      this.rules(),
      measureSplitter(this.box().nativeElement, this.orientation()),
    );
    const sizes = this.shown();
    if (!sizes.some((size, i) => isSplitterCollapsed(size, limits[i]))) this.restore = sizes;
    return limits;
  }
}

/** Everything needed for a splitter, for one `imports` entry. */
export const NEXA_SPLITTER = [NexaSplitter, NexaSplitterPanel] as const;
