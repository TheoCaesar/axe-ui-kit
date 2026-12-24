import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import {
  WORKFLOW_GRAPH_CLASS,
  WORKFLOW_GRAPH_DEFAULTS,
  WORKFLOW_ICON_PATHS,
  WORKFLOW_LABELS,
  cx,
  getWorkflowLayout,
  getWorkflowMove,
  getWorkflowPath,
  getWorkflowStepClassName,
  getWorkflowStepText,
  type WorkflowLabels,
  type WorkflowLine,
  type WorkflowNode,
  type WorkflowOrientation,
  type WorkflowStepInput,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/**
 * Steps as boxes joined by lines, for pipelines, approvals and orders.
 *
 *   <nexa-workflow-graph label="Release" [steps]="steps" pressable (stepSelect)="open($event)" />
 */
@Component({
  selector: "nexa-workflow-graph",
  imports: [NexaPathIcon, NgTemplateOutlet],
  host: { "[class]": "className()", style: "display: block" },
  template: `
    <ng-template #content let-node>
      <span class="nexa-workflow__icon"><svg nexaPathIcon [d]="iconOf(node)"></svg></span>
      <span class="nexa-workflow__text">
        <span class="nexa-workflow__label">{{ node.step.label }}</span>
        @if (node.step.description) {
          <span class="nexa-workflow__description">{{ node.step.description }}</span>
        }
      </span>
      @if (node.step.meta) {
        <span class="nexa-workflow__meta">{{ node.step.meta }}</span>
      }
      <span class="nexa-visually-hidden">, {{ textOf(node) }}</span>
    </ng-template>

    <div class="nexa-workflow__canvas" [style.width.px]="layout().width" [style.height.px]="layout().height">
      <svg
        class="nexa-workflow__lines"
        [attr.width]="layout().width"
        [attr.height]="layout().height"
        aria-hidden="true"
      >
        @for (edge of layout().edges; track edge.id) {
          <path [attr.class]="lineClass(edge.id, edge.done, edge.back ? 'back' : null)" [attr.d]="edge.d" />
          <path [attr.class]="lineClass(edge.id, edge.done, 'arrow')" [attr.d]="edge.arrow" />
        }
        @for (edge of layout().edges; track edge.id) {
          @if (edge.label; as text) {
            <text class="nexa-workflow__line-label" [attr.x]="text.x" [attr.y]="text.y">{{ text.text }}</text>
          }
        }
      </svg>
      <ol class="nexa-workflow__steps" [attr.aria-label]="label()">
        @for (node of layout().nodes; track node.step.id) {
          <li
            class="nexa-workflow__item"
            [style.left.px]="node.x"
            [style.top.px]="node.y"
            [style.width.px]="stepWidth() ?? defaults.stepWidth"
            [style.height.px]="stepHeight() ?? defaults.stepHeight"
            (pointerenter)="over.set(node.step.id)"
            (pointerleave)="over.set(null)"
          >
            @if (pressable()) {
              <button
                type="button"
                [class]="stepClass(node)"
                [attr.data-step]="node.step.id"
                [attr.aria-current]="selectedId() === node.step.id ? 'true' : null"
                [attr.title]="node.step.label"
                (click)="stepSelect.emit(node.step)"
                (focus)="over.set(node.step.id)"
                (blur)="over.set(null)"
                (keydown)="onKeydown($event, node.step.id)"
              >
                <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: node }" />
              </button>
            } @else {
              <div [class]="stepClass(node)" [attr.title]="node.step.label">
                <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: node }" />
              </div>
            }
          </li>
        }
      </ol>
    </div>
  `,
})
export class NexaWorkflowGraph {
  /** What the graph is about, for screen readers. */
  readonly label = input.required<string>();
  /** The steps. `after` says which ones come before it. */
  readonly steps = input.required<readonly WorkflowStepInput[]>();
  readonly orientation = input<WorkflowOrientation>();
  readonly lines = input<WorkflowLine>();
  /** Size of a box, in px. */
  readonly stepWidth = input(undefined, { transform: optionalNumber });
  readonly stepHeight = input(undefined, { transform: optionalNumber });
  /** Id of the step that is marked, such as the one you show details of. */
  readonly selectedId = input<string | null>();
  /** Makes the boxes buttons. Listen to `stepSelect`. */
  readonly pressable = input(false, { transform: booleanAttribute });
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Names of the statuses, for translation. */
  readonly labels = input<Partial<WorkflowLabels>>();
  /** A step was pressed. */
  readonly stepSelect = output<WorkflowStepInput>();

  protected readonly defaults = WORKFLOW_GRAPH_DEFAULTS;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly over = signal<string | null>(null);
  protected readonly className = computed(() =>
    cx(WORKFLOW_GRAPH_CLASS, this.bordered() && `${WORKFLOW_GRAPH_CLASS}--bordered`),
  );
  protected readonly layout = computed(() =>
    getWorkflowLayout(this.steps(), {
      orientation: this.orientation(),
      lines: this.lines(),
      stepWidth: this.stepWidth(),
      stepHeight: this.stepHeight(),
    }),
  );
  private readonly path = computed(() => {
    const over = this.over();
    const { nodes, edges } = this.layout();
    return over !== null && nodes.some((one) => one.step.id === over) ? getWorkflowPath(edges, over) : null;
  });

  protected iconOf(node: WorkflowNode): string {
    return WORKFLOW_ICON_PATHS[node.status];
  }
  protected textOf(node: WorkflowNode): string {
    return getWorkflowStepText(node, { ...WORKFLOW_LABELS, ...this.labels() });
  }
  protected stepClass(node: WorkflowNode): string {
    const path = this.path();
    return getWorkflowStepClassName(node, {
      selected: this.selectedId() === node.step.id,
      dimmed: path !== null && !path.steps.has(node.step.id),
      pressable: this.pressable(),
    });
  }
  protected lineClass(id: string, done: boolean, more: string | null): string {
    const base = `${WORKFLOW_GRAPH_CLASS}__line`;
    const path = this.path();
    return cx(
      base,
      done && `${base}--done`,
      more && `${base}--${more}`,
      path && (path.edges.has(id) ? `${base}--active` : `${base}--dimmed`),
    );
  }
  protected onKeydown(event: KeyboardEvent, id: string): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = getWorkflowMove(event.key, id, this.layout(), this.orientation());
    if (next === null) return;
    event.preventDefault();
    [...this.host.querySelectorAll<HTMLElement>("[data-step]")]
      .find((one) => one.dataset["step"] === next)
      ?.focus();
  }
}
