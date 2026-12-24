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
  resolveOptions,
  type WorkflowGraphOptions,
  type WorkflowLabels,
  type WorkflowNode,
  type WorkflowStepInput,
} from "@nexa-ui/core";
import { useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type Ref } from "react";
import { PathIcon } from "../utils/icon";

export interface WorkflowGraphProps
  extends WorkflowGraphOptions, Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** What the graph is about, for screen readers. */
  label: string;
  /** The steps. `after` says which ones come before it. */
  steps: readonly WorkflowStepInput[];
  /** Id of the step that is marked, such as the one you show details of. */
  selectedId?: string | null;
  /** Makes the boxes buttons. */
  onStepSelect?: (step: WorkflowStepInput) => void;
  bordered?: boolean;
  /** Names of the statuses, for translation. */
  labels?: Partial<WorkflowLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Steps as boxes joined by lines, for pipelines, approvals and orders.
 *
 *   <WorkflowGraph label="Release" steps={[
 *     { id: "build", label: "Build", status: "success" },
 *     { id: "deploy", label: "Deploy", after: ["build"] },
 *   ]} />
 */
export function WorkflowGraph({
  label,
  steps,
  orientation,
  lines,
  stepWidth,
  stepHeight,
  selectedId,
  onStepSelect,
  bordered,
  labels: ownLabels,
  className,
  ref,
  ...rest
}: WorkflowGraphProps) {
  const layout = useMemo(
    () => getWorkflowLayout(steps, { orientation, lines, stepWidth, stepHeight }),
    [steps, orientation, lines, stepWidth, stepHeight],
  );
  const labels = { ...WORKFLOW_LABELS, ...ownLabels };
  const list = useRef<HTMLOListElement>(null);
  const [over, setOver] = useState<string | null>(null);
  const path =
    over !== null && layout.nodes.some((one) => one.step.id === over)
      ? getWorkflowPath(layout.edges, over)
      : null;
  const size = resolveOptions(WORKFLOW_GRAPH_DEFAULTS, { stepWidth, stepHeight });

  const onKeyDown = (event: KeyboardEvent, id: string) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = getWorkflowMove(event.key, id, layout, orientation);
    if (next === null) return;
    event.preventDefault();
    [...list.current!.querySelectorAll<HTMLElement>("[data-step]")]
      .find((one) => one.dataset.step === next)
      ?.focus();
  };
  const lineClass = (id: string, done: boolean, more?: string) => {
    const base = `${WORKFLOW_GRAPH_CLASS}__line`;
    return cx(
      base,
      done && `${base}--done`,
      more && `${base}--${more}`,
      path && (path.edges.has(id) ? `${base}--active` : `${base}--dimmed`),
    );
  };
  const content = (node: WorkflowNode) => (
    <>
      <span className="nexa-workflow__icon">
        <PathIcon d={WORKFLOW_ICON_PATHS[node.status]} />
      </span>
      <span className="nexa-workflow__text">
        <span className="nexa-workflow__label">{node.step.label}</span>
        {node.step.description && <span className="nexa-workflow__description">{node.step.description}</span>}
      </span>
      {node.step.meta && <span className="nexa-workflow__meta">{node.step.meta}</span>}
      <span className="nexa-visually-hidden">, {getWorkflowStepText(node, labels)}</span>
    </>
  );

  return (
    <div
      {...rest}
      ref={ref}
      className={cx(WORKFLOW_GRAPH_CLASS, bordered && `${WORKFLOW_GRAPH_CLASS}--bordered`, className)}
    >
      <div className="nexa-workflow__canvas" style={{ width: layout.width, height: layout.height }}>
        <svg className="nexa-workflow__lines" width={layout.width} height={layout.height} aria-hidden="true">
          {layout.edges.map((edge) => (
            <g key={edge.id}>
              <path className={lineClass(edge.id, edge.done, edge.back ? "back" : undefined)} d={edge.d} />
              <path className={lineClass(edge.id, edge.done, "arrow")} d={edge.arrow} />
            </g>
          ))}
          {layout.edges.map(
            (edge) =>
              edge.label && (
                <text key={edge.id} className="nexa-workflow__line-label" x={edge.label.x} y={edge.label.y}>
                  {edge.label.text}
                </text>
              ),
          )}
        </svg>
        <ol ref={list} className="nexa-workflow__steps" aria-label={label}>
          {layout.nodes.map((node) => {
            const { id } = node.step;
            const selected = selectedId === id;
            const name = getWorkflowStepClassName(node, {
              selected,
              dimmed: path !== null && !path.steps.has(id),
              pressable: onStepSelect !== undefined,
            });
            return (
              <li
                key={id}
                className="nexa-workflow__item"
                style={{ left: node.x, top: node.y, width: size.stepWidth, height: size.stepHeight }}
                onPointerEnter={() => setOver(id)}
                onPointerLeave={() => setOver(null)}
              >
                {onStepSelect ? (
                  <button
                    type="button"
                    className={name}
                    data-step={id}
                    aria-current={selected || undefined}
                    title={node.step.label}
                    onClick={() => onStepSelect(node.step)}
                    onFocus={() => setOver(id)}
                    onBlur={() => setOver(null)}
                    onKeyDown={(event) => onKeyDown(event, id)}
                  >
                    {content(node)}
                  </button>
                ) : (
                  <div className={name} title={node.step.label}>
                    {content(node)}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
