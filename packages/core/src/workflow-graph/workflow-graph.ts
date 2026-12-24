import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless WorkflowGraph: steps as boxes, joined by lines, for pipelines,
 * approvals and orders.
 *
 * Anatomy:
 *
 *   div.nexa-workflow                     scrolls sideways when it doesn't fit
 *     div.nexa-workflow__canvas           as big as the graph
 *       svg.nexa-workflow__lines          decorative: the lines and their labels
 *       ol.nexa-workflow__steps           named by the label
 *         li                              at the place the layout gives it
 *           button.nexa-workflow__step    or a div, when there is nothing to press
 *             span.nexa-workflow__icon    status
 *             span.nexa-workflow__text    label and description
 *             span.nexa-workflow__meta    such as how long it took
 *
 * The layout is that of a layered graph: a step comes one column after the
 * last step it waits for. Within a column, steps move towards the ones they
 * are joined to, so that few lines cross.
 */

export const WORKFLOW_STATUSES = [
  "pending",
  "running",
  "waiting",
  "success",
  "failed",
  "skipped",
  "cancelled",
] as const;
export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number];

export const WORKFLOW_ORIENTATIONS = ["horizontal", "vertical"] as const;
export type WorkflowOrientation = (typeof WORKFLOW_ORIENTATIONS)[number];
export const WORKFLOW_LINES = ["curved", "straight"] as const;
export type WorkflowLine = (typeof WORKFLOW_LINES)[number];

/** What a step waits for, with a text on the line when there is a choice: `{ id: "review", label: "Approved" }`. */
export interface WorkflowLinkInput {
  id: string;
  label?: string;
}

export interface WorkflowStepInput {
  id: string;
  label: string;
  /** A second line of text. */
  description?: string;
  /** Short text at the end, such as "2m 14s". */
  meta?: string;
  status?: WorkflowStatus;
  /** The steps that come before this one. */
  after?: readonly (string | WorkflowLinkInput)[];
}

export interface WorkflowGraphOptions {
  orientation?: WorkflowOrientation;
  lines?: WorkflowLine;
  /** Size of a box, in px. */
  stepWidth?: number;
  stepHeight?: number;
}

export const WORKFLOW_GRAPH_DEFAULTS: Required<WorkflowGraphOptions> = {
  orientation: "horizontal",
  lines: "curved",
  stepWidth: 208,
  stepHeight: 60,
};

export type WorkflowLabels = Record<WorkflowStatus, string> & {
  /** Read after a step: "after Build, Test". */
  after: string;
};
export const WORKFLOW_LABELS: WorkflowLabels = {
  pending: "Not started",
  running: "Running",
  waiting: "Waiting for approval",
  success: "Done",
  failed: "Failed",
  skipped: "Skipped",
  cancelled: "Cancelled",
  after: "after",
};

export const WORKFLOW_GRAPH_CLASS = "nexa-workflow";

/** Path data (24×24 grid, 2px stroke) of the status icons. */
export const WORKFLOW_ICON_PATHS: Record<WorkflowStatus, string> = {
  pending: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z",
  running: "M12 3a9 9 0 1 0 9 9",
  waiting: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM12 7v5l3 2",
  success: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM8 12.5l2.8 2.8L16 9.5",
  failed: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM15 9l-6 6M9 9l6 6",
  skipped: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM9 9l3 3-3 3M15 9v6",
  cancelled: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18ZM8 12h8",
};

export interface WorkflowNode {
  step: WorkflowStepInput;
  status: WorkflowStatus;
  x: number;
  y: number;
  /** Column (or row, when vertical), from 0. */
  layer: number;
  /** Labels of the steps before it. */
  after: string[];
}
export interface WorkflowEdge {
  /** Ids of both steps, for a key. */
  id: string;
  from: string;
  to: string;
  d: string;
  /** The point of the arrow, at the end of the line. */
  arrow: string;
  label?: { text: string; x: number; y: number };
  /** The step after it has started, so this part of the way is behind you. */
  done: boolean;
  /** Goes back to an earlier step, such as "ask for changes". */
  back: boolean;
}
export interface WorkflowLayout {
  width: number;
  height: number;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

const GAP = 20;
const LAYER_GAP = 64;
const LABEL_GAP = 112;
/** Lines and focus rings stay inside the drawing. */
const EDGE = 6;

interface Slot {
  id: string;
  /** A place that a long line passes through, without a step. */
  ghost: boolean;
  before: Slot[];
  next: Slot[];
  place: number;
}

/** Gives every step a place, and every line its path. */
export function getWorkflowLayout(
  steps: readonly WorkflowStepInput[],
  options: WorkflowGraphOptions = {},
): WorkflowLayout {
  const { orientation, lines, stepWidth, stepHeight } = resolveOptions(WORKFLOW_GRAPH_DEFAULTS, options);
  const upright = orientation === "vertical";
  const byId = new Map(steps.map((step) => [step.id, step]));
  // Steps that aren't there are ignored, and so is a step that waits for itself.
  const links = steps.flatMap((step) =>
    (step.after ?? [])
      .map((one) => (typeof one === "string" ? { id: one, label: undefined } : one))
      .filter((one) => byId.has(one.id) && one.id !== step.id)
      .map((one) => ({ from: one.id, to: step.id, label: one.label, back: false })),
  );

  // A line that closes a circle goes back. Without those, there is an order.
  const outgoing = new Map(steps.map((step) => [step.id, links.filter((one) => one.from === step.id)]));
  const state = new Map<string, "busy" | "done">();
  const order: string[] = [];
  const visit = (id: string) => {
    state.set(id, "busy");
    for (const link of outgoing.get(id)!) {
      const seen = state.get(link.to);
      if (seen === "busy") link.back = true;
      else if (!seen) visit(link.to);
    }
    state.set(id, "done");
    order.unshift(id);
  };
  // From the first steps on, so that in a circle the first step in your list comes first.
  for (const step of steps)
    if (!links.some((one) => one.to === step.id)) if (!state.has(step.id)) visit(step.id);
  for (const step of steps) if (!state.has(step.id)) visit(step.id);

  const forward = links.filter((one) => !one.back);
  const layerOf = new Map<string, number>();
  for (const id of order) {
    const before = forward.filter((one) => one.to === id).map((one) => layerOf.get(one.from)! + 1);
    layerOf.set(id, Math.max(0, ...before));
  }

  // A line that skips a column gets a place in it, so it goes around the boxes there.
  const layers: Slot[][] = Array.from({ length: Math.max(-1, ...layerOf.values()) + 1 }, () => []);
  const slots = new Map<string, Slot>();
  const slot = (id: string, ghost: boolean, layer: number): Slot => {
    const one: Slot = { id, ghost, before: [], next: [], place: 0 };
    layers[layer]!.push(one);
    slots.set(id, one);
    return one;
  };
  for (const step of steps) slot(step.id, false, layerOf.get(step.id)!);
  const ways = forward.map((link) => {
    const way = [slots.get(link.from)!];
    for (let layer = layerOf.get(link.from)! + 1; layer < layerOf.get(link.to)!; layer++)
      way.push(slot(`${link.from}>${link.to}@${layer}`, true, layer));
    way.push(slots.get(link.to)!);
    for (let i = 1; i < way.length; i++) {
      way[i]!.before.push(way[i - 1]!);
      way[i - 1]!.next.push(way[i]!);
    }
    return { link, way };
  });

  // Order each column by the middle of what it is joined to, a few times in both directions.
  const number = () => {
    for (const layer of layers) for (const [i, one] of layer.entries()) one.place = i;
  };
  const crossings = () =>
    layers.reduce((sum, layer) => {
      const pairs = layer.flatMap((one) => one.next.map((other) => [one.place, other.place] as const));
      let count = 0;
      for (let i = 0; i < pairs.length; i++)
        for (let j = i + 1; j < pairs.length; j++)
          if ((pairs[i]![0] - pairs[j]![0]) * (pairs[i]![1] - pairs[j]![1]) < 0) count++;
      return sum + count;
    }, 0);
  number();
  let best = { count: crossings(), layers: layers.map((layer) => [...layer]) };
  for (let round = 0; round < 8 && best.count > 0; round++) {
    const side = round % 2 === 0 ? "before" : "next";
    for (const layer of side === "before" ? layers : [...layers].reverse()) {
      const middle = new Map(
        layer.map((one) => [
          one,
          one[side].length
            ? one[side].reduce((sum, other) => sum + other.place, 0) / one[side].length
            : one.place,
        ]),
      );
      layer.sort((a, b) => middle.get(a)! - middle.get(b)!);
      for (const [i, one] of layer.entries()) one.place = i;
    }
    const count = crossings();
    if (count < best.count) best = { count, layers: layers.map((layer) => [...layer]) };
  }

  // Places across the columns, in px. Each one goes to the middle of its neighbours as far as the others allow.
  const size = upright ? stepWidth : stepHeight;
  const sizeOf = (one: Slot) => (one.ghost ? 12 : size);
  const at = new Map<Slot, number>();
  for (const layer of best.layers) {
    let next = 0;
    for (const one of layer) {
      at.set(one, next + sizeOf(one) / 2);
      next += sizeOf(one) + GAP;
    }
  }
  const settle = (layer: Slot[], side: "before" | "next") => {
    const wanted = layer.map((one) =>
      one[side].length
        ? one[side].reduce((sum, other) => sum + at.get(other)!, 0) / one[side].length
        : at.get(one)!,
    );
    const distance = (i: number) => (sizeOf(layer[i - 1]!) + sizeOf(layer[i]!)) / 2 + GAP;
    // Push down from the first and up from the last, and take the middle: nothing overlaps and it stays even.
    const down = [...wanted];
    for (let i = 1; i < down.length; i++) down[i] = Math.max(down[i]!, down[i - 1]! + distance(i));
    const up = [...wanted];
    for (let i = up.length - 2; i >= 0; i--) up[i] = Math.min(up[i]!, up[i + 1]! - distance(i + 1));
    for (const [i, one] of layer.entries()) at.set(one, (down[i]! + up[i]!) / 2);
  };
  for (let round = 0; round < 4; round++) {
    for (const layer of best.layers.slice(1)) settle(layer, "before");
    for (const layer of best.layers.slice(0, -1).reverse()) settle(layer, "next");
  }
  for (const layer of best.layers.slice(1)) settle(layer, "before");

  const all = best.layers.flat();
  const start = Math.min(0, ...all.map((one) => at.get(one)! - sizeOf(one) / 2));
  const across = Math.max(0, ...all.map((one) => at.get(one)! + sizeOf(one) / 2 - start));
  const backLinks = links.filter((one) => one.back);
  const depth = upright ? stepHeight : stepWidth;
  // A gap with a text in it is wider.
  const layerGaps = layers.map((_, i) =>
    forward.some((one) => one.label && layerOf.get(one.to) === i + 1)
      ? upright
        ? 72
        : LABEL_GAP
      : upright
        ? 44
        : LAYER_GAP,
  );
  const layerAt = layers.map(
    (_, i) => EDGE + layerGaps.slice(0, i).reduce((sum, gap) => sum + gap + depth, 0),
  );
  const along = layers.length ? layerAt.at(-1)! + depth + EDGE : 0;
  const middleOf = (one: Slot) => at.get(one)! - start + EDGE;
  const point = (main: number, cross: number) =>
    upright ? `${round2(cross)} ${round2(main)}` : `${round2(main)} ${round2(cross)}`;

  const join = (from: [number, number], to: [number, number]): string => {
    const half = (from[0] + to[0]) / 2;
    if (Math.abs(from[1] - to[1]) < 0.5) return `L${point(...to)}`;
    if (lines === "curved") return `C${point(half, from[1])} ${point(half, to[1])} ${point(...to)}`;
    // Two corners, rounded.
    const r = Math.min(8, Math.abs(from[1] - to[1]) / 2, Math.abs(to[0] - from[0]) / 2);
    const turn = Math.sign(to[1] - from[1]);
    return (
      `L${point(half - r, from[1])}Q${point(half, from[1])} ${point(half, from[1] + turn * r)}` +
      `L${point(half, to[1] - turn * r)}Q${point(half, to[1])} ${point(half + r, to[1])}L${point(...to)}`
    );
  };
  // `main` and `cross` are the direction the line comes in from.
  const arrowAt = ([a, b]: [number, number], main: number, cross: number): string =>
    `M${point(a - 7 * main - 4 * cross, b - 7 * cross - 4 * main)}L${point(a, b)}` +
    `L${point(a - 7 * main + 4 * cross, b - 7 * cross + 4 * main)}`;
  const started = (id: string) =>
    !["pending", "skipped", "cancelled"].includes(byId.get(id)!.status ?? "pending");

  const edges = ways.map(({ link, way }): WorkflowEdge => {
    let d = "";
    let last: [number, number] = [layerAt[layerOf.get(link.from)!]! + depth, middleOf(way[0]!)];
    d += `M${point(...last)}`;
    for (const [i, one] of way.slice(1).entries()) {
      const layer = layerOf.get(link.from)! + i + 1;
      // Just before the box, so the arrow doesn't touch it.
      const entry: [number, number] = [layerAt[layer]! - (one.ghost ? 0 : 3), middleOf(one)];
      d += join(last, entry);
      last = one.ghost ? [layerAt[layer]! + depth, middleOf(one)] : entry;
      if (one.ghost) d += `L${point(...last)}`;
    }
    const target = way.at(-1)!;
    const source = way.at(-2)!;
    const gap = layerGaps[layerOf.get(link.to)! - 1]!;
    // Near the end of the line, where it belongs to one step only.
    const main = layerAt[layerOf.get(link.to)!]! - gap / 2;
    const cross = (middleOf(target) + middleOf(source)) / 2;
    return {
      id: `${link.from}>${link.to}`,
      from: link.from,
      to: link.to,
      d,
      arrow: arrowAt(last, 1, 0),
      ...(link.label && {
        label: { text: link.label, x: upright ? cross : main, y: upright ? main : cross },
      }),
      done: started(link.to),
      back: false,
    };
  });
  // Lines back go around everything, each a little further out.
  const far = across + 2 * EDGE;
  for (const [i, link] of backLinks.entries()) {
    const lane = far + 14 + i * 26;
    const from = layerAt[layerOf.get(link.from)!]! + depth / 2;
    const to = layerAt[layerOf.get(link.to)!]! + depth / 2;
    const [a, b] = [middleOf(slots.get(link.from)!) + size / 2, middleOf(slots.get(link.to)!) + size / 2];
    const r = 10 * Math.sign(to - from || -1);
    edges.push({
      id: `${link.from}>${link.to}`,
      from: link.from,
      to: link.to,
      d:
        `M${point(from, a)}L${point(from, lane - 10)}Q${point(from, lane)} ${point(from + r, lane)}` +
        `L${point(to - r, lane)}Q${point(to, lane)} ${point(to, lane - 10)}L${point(to, b + 3)}`,
      arrow: arrowAt([to, b + 3], 0, -1),
      ...(link.label && {
        label: {
          text: link.label,
          x: upright ? lane : (from + to) / 2,
          y: upright ? (from + to) / 2 : lane,
        },
      }),
      done: false,
      back: true,
    });
  }
  const crossSize = steps.length
    ? far + (backLinks.length ? 26 * backLinks.length + (upright ? 40 : 4) : 0)
    : 0;

  const nodes = order
    .map((id): WorkflowNode => {
      const step = byId.get(id)!;
      const layer = layerOf.get(id)!;
      const [main, cross] = [layerAt[layer]!, middleOf(slots.get(id)!) - size / 2];
      return {
        step,
        status: step.status ?? "pending",
        x: round2(upright ? cross : main),
        y: round2(upright ? main : cross),
        layer,
        after: links.filter((one) => one.to === id).map((one) => byId.get(one.from)!.label),
      };
    })
    // The order for the keyboard: column by column, from top to bottom.
    .sort((a, b) => a.layer - b.layer || (upright ? a.x - b.x : a.y - b.y));
  return { width: upright ? crossSize : along, height: upright ? along : crossSize, nodes, edges };
}

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Everything that comes before and after a step, for lighting up its way. */
export function getWorkflowPath(
  edges: readonly WorkflowEdge[],
  id: string,
): { steps: Set<string>; edges: Set<string> } {
  const found = { steps: new Set([id]), edges: new Set<string>() };
  const walk = (at: string, from: "from" | "to", to: "from" | "to") => {
    for (const edge of edges) {
      if (edge.back || edge[from] !== at) continue;
      found.edges.add(edge.id);
      if (!found.steps.has(edge[to])) {
        found.steps.add(edge[to]);
        walk(edge[to], from, to);
      }
    }
  };
  walk(id, "from", "to");
  walk(id, "to", "from");
  return found;
}

/**
 * Where an arrow key goes. Along the graph: to the step before or after. Across
 * it: to the neighbour in the same column. Null when there is none, or for other keys.
 */
export function getWorkflowMove(
  key: string,
  id: string,
  layout: WorkflowLayout,
  orientation: WorkflowOrientation = "horizontal",
): string | null {
  const index = layout.nodes.findIndex((one) => one.step.id === id);
  if (index < 0) return null;
  if (key === "Home") return layout.nodes[0]!.step.id;
  if (key === "End") return layout.nodes.at(-1)!.step.id;
  const upright = orientation === "vertical";
  const [back, on, previous, next] = upright
    ? ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
    : ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  if (key === back) return layout.edges.find((one) => !one.back && one.to === id)?.from ?? null;
  if (key === on) return layout.edges.find((one) => !one.back && one.from === id)?.to ?? null;
  if (key !== previous && key !== next) return null;
  const other = layout.nodes[index + (key === next ? 1 : -1)];
  return other?.layer === layout.nodes[index]!.layer ? other.step.id : null;
}

export function getWorkflowStepClassName(
  node: WorkflowNode,
  state: { selected?: boolean; dimmed?: boolean; pressable?: boolean } = {},
): string {
  const base = `${WORKFLOW_GRAPH_CLASS}__step`;
  return cx(
    base,
    `${base}--${node.status}`,
    state.selected && `${base}--selected`,
    state.dimmed && `${base}--dimmed`,
    state.pressable && `${base}--pressable`,
  );
}

/** What a screen reader hears after the label: "Running, after Build, Test". */
export function getWorkflowStepText(node: WorkflowNode, labels: WorkflowLabels = WORKFLOW_LABELS): string {
  const after = node.after.length > 0 ? `${labels.after} ${node.after.join(", ")}` : "";
  return [labels[node.status], after].filter(Boolean).join(", ");
}
