import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  type ElementRef,
  TemplateRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  CHART_DEFAULTS,
  CHART_LEGEND_LINE_PATH,
  CHART_PATTERN_PATHS,
  CHART_START_WIDTH,
  attachChart,
  createId,
  getChartClassName,
  getChartLabels,
  getChartLegend,
  getChartPointInfo,
  getChartPointText,
  getChartTableRows,
  placeChartTooltip,
  watchChartWidth,
  type ChartContext,
  type ChartLabels,
  type ChartLegend,
  type ChartLegendItem,
  type ChartMark,
  type ChartPointInfo,
  type ChartScene,
} from "@nexa-ui/core";

/**
 * Your own content for the details:
 *
 *   <nexa-line-chart …>
 *     <ng-template nexaChartTooltip let-point>{{ point.title }}</ng-template>
 *   </nexa-line-chart>
 */
@Directive({ selector: "ng-template[nexaChartTooltip]" })
export class NexaChartTooltip {
  readonly template = inject<TemplateRef<{ $implicit: ChartPointInfo }>>(TemplateRef);

  // Only for the type checker, so `let-point` has a type.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  static ngTemplateContextGuard(
    _: NexaChartTooltip,
    context: unknown,
  ): context is { $implicit: ChartPointInfo } {
    return true;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
}

/** What every chart takes, besides its own options. */
@Directive()
export abstract class NexaChartBase {
  /** What the chart shows, such as "Revenue per month". Read by screen readers, and shown with `showLabel`. */
  readonly label = input.required<string>();
  /** Height of the drawing, in px. The width follows from the place it is in. */
  readonly height = input(CHART_DEFAULTS.height, { transform: numberAttribute });
  readonly legend = input<ChartLegend>();
  /** Textures, dashes and other markers, so nobody has to go by colour alone. */
  readonly patterns = input(false, { transform: booleanAttribute });
  /** Shows the details of what you point at. */
  readonly tooltip = input(true, { transform: booleanAttribute });
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Shows the label above the chart. It is always read by screen readers. */
  readonly showLabel = input(false, { transform: booleanAttribute });
  /** A button that shows the values as a table. */
  readonly tableButton = input(false, { transform: booleanAttribute });
  /** Such as "nl". Default: the language of the browser. */
  readonly locale = input<string>();
  /** Texts, for translation. */
  readonly labels = input<Partial<ChartLabels>>();
  /** What is pointed at, by mouse, finger or keyboard. And null when that ends. */
  readonly activeChange = output<ChartPointInfo | null>();
  /** On a click, a tap, or Enter. */
  readonly pointSelect = output<ChartPointInfo>();

  /** @internal */
  readonly tooltipContent = contentChild(NexaChartTooltip);
  /** @internal */
  abstract build(context: ChartContext): ChartScene;
}

/** Draws any scene of the core. Only used inside the kit. */
@Component({
  selector: "nexa-chart-view",
  imports: [NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `
    <ng-template #patternDefs let-patterns let-id="id">
      <svg:defs>
        @for (pattern of patterns; track $index) {
          <svg:pattern [attr.id]="id + 'p' + $index" width="8" height="8" patternUnits="userSpaceOnUse">
            <svg:rect class="nexa-chart__pattern-fill" width="8" height="8" [style.--_c]="pattern.color" />
            <svg:path class="nexa-chart__pattern-lines" [attr.d]="patternPaths[pattern.variant]" />
          </svg:pattern>
        }
      </svg:defs>
    </ng-template>

    <ng-template #legendContent let-item>
      @if (item.kind === "line") {
        <svg class="nexa-chart__key nexa-chart__key--line" viewBox="0 0 24 16" aria-hidden="true">
          <path
            class="nexa-chart__line"
            [attr.d]="legendLine"
            [attr.stroke-dasharray]="item.dash"
            [style.--_c]="item.color"
          />
        </svg>
      } @else {
        <svg class="nexa-chart__key" viewBox="0 0 16 16" aria-hidden="true">
          @if (patternOf(item); as pattern) {
            <ng-container
              [ngTemplateOutlet]="patternDefs"
              [ngTemplateOutletContext]="{ $implicit: [pattern], id: id + item.id }"
            />
          }
          @if (item.marker) {
            <path
              [attr.class]="item.kind === 'box' ? 'nexa-chart__candle-open' : 'nexa-chart__bar'"
              [attr.d]="item.marker"
              [style.--_c]="item.color"
            />
          } @else {
            <rect
              class="nexa-chart__bar"
              x="2"
              y="2"
              width="12"
              height="12"
              rx="3"
              [style.--_c]="item.color"
              [style.fill]="patternOf(item) ? 'url(#' + id + item.id + 'p0)' : null"
            />
          }
        </svg>
      }
      {{ item.label }}
    </ng-template>

    <figure [class]="className()" [attr.aria-label]="chart().label()">
      @if (chart().showLabel() || chart().tableButton()) {
        <div class="nexa-chart__header">
          @if (chart().showLabel()) {
            <span class="nexa-chart__label" aria-hidden="true">{{ chart().label() }}</span>
          }
          @if (chart().tableButton()) {
            <button type="button" class="nexa-chart__table-button" (click)="asTable.set(!asTable())">
              {{ asTable() ? labels().showChart : labels().showTable }}
            </button>
          }
        </div>
      }
      @if (!asTable()) {
        <div class="nexa-chart__body">
          <div
            #plot
            class="nexa-chart__plot"
            [attr.role]="empty() ? null : 'application'"
            [attr.aria-label]="empty() ? null : plotLabel()"
            [attr.aria-describedby]="empty() ? null : id + 'hint'"
            [attr.tabindex]="empty() ? null : 0"
            [attr.data-active]="point() ? '' : null"
          >
            <svg
              class="nexa-chart__svg"
              [attr.viewBox]="viewBox()"
              [style.height.px]="scene().height"
              aria-hidden="true"
            >
              @if (scene().patterns.length > 0) {
                <ng-container
                  [ngTemplateOutlet]="patternDefs"
                  [ngTemplateOutletContext]="{ $implicit: scene().patterns, id }"
                />
              }
              @for (mark of scene().marks; track $index) {
                @if (mark.type === "text") {
                  <text
                    [attr.class]="markClass(mark)"
                    [attr.x]="mark.x"
                    [attr.y]="mark.y"
                    [attr.text-anchor]="mark.anchor"
                    [style.--_c]="mark.color"
                  >
                    {{ mark.text }}
                  </text>
                } @else {
                  <path
                    [attr.class]="markClass(mark)"
                    [attr.d]="mark.d"
                    [attr.opacity]="mark.opacity"
                    [attr.stroke-dasharray]="mark.dash"
                    [attr.data-pattern]="mark.pattern"
                    [style.--_c]="mark.color"
                    [style.--_w]="mark.width === undefined ? null : mark.width + 'px'"
                    [style.fill]="mark.pattern === undefined ? null : 'url(#' + id + 'p' + mark.pattern + ')'"
                  />
                }
              }
            </svg>
            @if (point(); as now) {
              @if (now.active.length > 0) {
                <svg
                  class="nexa-chart__svg"
                  style="position: absolute; inset: 0; pointer-events: none"
                  [attr.viewBox]="viewBox()"
                  [style.height.px]="scene().height"
                  aria-hidden="true"
                >
                  @for (shape of now.active; track $index) {
                    <path
                      [attr.class]="'nexa-chart__' + shape.part"
                      [attr.d]="shape.d"
                      [style.--_c]="shape.color"
                    />
                  }
                </svg>
              }
              @if (chart().tooltip()) {
                <div #box class="nexa-chart__tooltip" aria-hidden="true">
                  @if (chart().tooltipContent(); as own) {
                    <ng-container
                      [ngTemplateOutlet]="own.template"
                      [ngTemplateOutletContext]="{ $implicit: info(now) }"
                    />
                  } @else {
                    @if (now.title) {
                      <div class="nexa-chart__tooltip-title">{{ now.title }}</div>
                    }
                    @for (detail of now.details; track $index) {
                      <div class="nexa-chart__detail">
                        @if (detail.color) {
                          <span class="nexa-chart__detail-key" [style.--_c]="detail.color"></span>
                        }
                        <span class="nexa-chart__detail-label">{{ detail.label }}</span>
                        <span class="nexa-chart__detail-value">{{ detail.value }}</span>
                      </div>
                    }
                  }
                </div>
              }
            }
            @if (empty()) {
              <div class="nexa-chart__empty">{{ labels().noData }}</div>
            }
            <span [id]="id + 'hint'" hidden>{{ labels().hint }}</span>
            <span class="nexa-visually-hidden" aria-live="polite">{{ spoken() }}</span>
          </div>
          @if (place() !== "none") {
            @if (scene().scale; as scale) {
              <div class="nexa-chart__legend nexa-chart__scale" aria-hidden="true">
                <span>{{ scale.low }}</span>
                <span class="nexa-chart__scale-bar" [style.--_colors]="scale.colors.join(', ')"></span>
                <span>{{ scale.high }}</span>
              </div>
            } @else {
              <ul class="nexa-chart__legend">
                @for (item of scene().legend; track item.id) {
                  <li>
                    @if (item.toggles) {
                      <button
                        type="button"
                        class="nexa-chart__legend-item"
                        [attr.aria-pressed]="!item.hidden"
                        (click)="toggle(item.id)"
                        (pointerenter)="highlight.set(item.hidden ? null : item.id)"
                        (pointerleave)="highlight.set(null)"
                        (focus)="highlight.set(item.hidden ? null : item.id)"
                        (blur)="highlight.set(null)"
                      >
                        <ng-container
                          [ngTemplateOutlet]="legendContent"
                          [ngTemplateOutletContext]="{ $implicit: item }"
                        />
                      </button>
                    } @else {
                      <span class="nexa-chart__legend-item">
                        <ng-container
                          [ngTemplateOutlet]="legendContent"
                          [ngTemplateOutletContext]="{ $implicit: item }"
                        />
                      </span>
                    }
                  </li>
                }
              </ul>
            }
          }
        </div>
      }
      <div
        [attr.class]="asTable() ? 'nexa-chart__table-scroll' : 'nexa-visually-hidden'"
        [style.max-height.px]="asTable() ? chart().height() : null"
        [attr.tabindex]="asTable() ? 0 : null"
        [attr.role]="asTable() ? 'region' : null"
        [attr.aria-label]="asTable() ? chart().label() : null"
      >
        <table class="nexa-chart__table">
          <caption class="nexa-visually-hidden">
            {{
              chart().label()
            }}
          </caption>
          <thead>
            <tr>
              @for (head of scene().table.head; track $index) {
                <th scope="col">{{ head }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track $index) {
              <tr>
                @for (cell of row; track $index) {
                  @if ($first) {
                    <th scope="row">{{ cell }}</th>
                  } @else {
                    <td>{{ cell }}</td>
                  }
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </figure>
  `,
})
export class NexaChartView {
  readonly chart = input.required<NexaChartBase>();

  protected readonly id = createId("nexa-chart");
  protected readonly legendLine = CHART_LEGEND_LINE_PATH;
  protected readonly patternPaths = CHART_PATTERN_PATHS;
  protected readonly info = getChartPointInfo;

  private readonly width = signal(CHART_START_WIDTH);
  private readonly hidden = signal<ReadonlySet<string>>(new Set());
  protected readonly highlight = signal<string | null>(null);
  protected readonly asTable = signal(false);
  private readonly active = signal<number | null>(null);
  private readonly aloud = signal(false);

  protected readonly labels = computed(() => getChartLabels(this.chart().labels()));
  protected readonly scene = computed(() => {
    const chart = this.chart();
    return chart.build({
      width: this.width(),
      height: chart.height(),
      hidden: this.hidden(),
      patterns: chart.patterns(),
      locale: chart.locale(),
      labels: this.labels(),
    });
  });
  protected readonly empty = computed(() => this.scene().marks.length === 0);
  protected readonly point = computed(() => {
    const index = this.active();
    return index === null ? undefined : this.scene().points[index];
  });
  protected readonly spoken = computed(() => {
    const point = this.point();
    return this.aloud() && point ? getChartPointText(point) : "";
  });
  protected readonly plotLabel = computed(() =>
    [this.chart().label(), this.scene().summary].filter(Boolean).join(", "),
  );
  protected readonly viewBox = computed(() => `0 0 ${this.scene().width} ${this.scene().height}`);
  protected readonly place = computed(() => getChartLegend(this.chart().legend(), this.scene()));
  protected readonly className = computed(() =>
    getChartClassName({ bordered: this.chart().bordered(), legend: this.place() }),
  );
  protected readonly rows = computed(() => getChartTableRows(this.scene(), this.asTable()));

  private readonly plot = viewChild<ElementRef<HTMLElement>>("plot");
  private readonly box = viewChild<ElementRef<HTMLElement>>("box");

  constructor() {
    afterRenderEffect((onCleanup) => {
      const plot = this.plot()?.nativeElement;
      if (!plot) return;
      const stopWidth = watchChartWidth(plot, (width) => this.width.set(width));
      const stop = attachChart(plot, {
        getScene: () => untracked(this.scene),
        getActive: () => untracked(this.active),
        onActive: (index, aloud) => {
          this.active.set(index);
          this.aloud.set(aloud);
          const point = untracked(this.point);
          untracked(this.chart).activeChange.emit(point ? getChartPointInfo(point) : null);
        },
        onSelect: (index) => {
          const point = untracked(this.scene).points[index];
          if (point) untracked(this.chart).pointSelect.emit(getChartPointInfo(point));
        },
      });
      onCleanup(() => {
        stopWidth();
        stop();
        this.active.set(null);
      });
    });
    afterRenderEffect(() => {
      const point = this.point();
      const [box, plot] = [this.box()?.nativeElement, this.plot()?.nativeElement];
      if (box && plot && point) placeChartTooltip(box, plot, this.scene(), point);
    });
  }

  protected toggle(id: string): void {
    this.hidden.update((hidden) => {
      const next = new Set(hidden);
      if (!next.delete(id)) next.add(id);
      return next;
    });
    this.highlight.set(null);
  }
  protected patternOf(item: ChartLegendItem) {
    return item.pattern === undefined ? undefined : this.scene().patterns[item.pattern];
  }
  protected markClass(mark: ChartMark): string {
    const highlight = this.highlight();
    const dim = highlight !== null && mark.series !== undefined && mark.series !== highlight;
    return `nexa-chart__${mark.part}${dim ? " nexa-chart__dim" : ""}`;
  }
}
