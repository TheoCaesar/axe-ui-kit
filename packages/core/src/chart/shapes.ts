import { clamp, px } from "./scale";
import type { ChartMarker } from "./types";

/** Path data for everything a chart draws. */

export interface XY {
  x: number;
  y: number;
}

export const linePath = (x1: number, y1: number, x2: number, y2: number): string =>
  `M${px(x1)} ${px(y1)}L${px(x2)} ${px(y2)}`;

export function circlePath(x: number, y: number, r: number): string {
  const d = px(2 * r);
  return `M${px(x - r)} ${px(y)}a${px(r)} ${px(r)} 0 1 0 ${d} 0a${px(r)} ${px(r)} 0 1 0 ${-d} 0Z`;
}

/** A box. `round` says which side has round corners: the end of a bar, not the side it grows from. */
export function boxPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 0,
  round: "all" | "top" | "bottom" | "left" | "right" | "none" = "all",
): string {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  const alongX = round === "left" || round === "right";
  const alongY = round === "top" || round === "bottom";
  const r = round === "none" ? 0 : px(Math.min(radius, alongX ? w : w / 2, alongY ? h : h / 2));
  const [tl, tr, br, bl] = (
    [
      ["top", "left"],
      ["top", "right"],
      ["bottom", "right"],
      ["bottom", "left"],
    ] as const
  ).map((sides) => (round === "all" || (sides as readonly string[]).includes(round) ? r : 0)) as [
    number,
    number,
    number,
    number,
  ];
  const corner = (size: number, dx: number, dy: number) =>
    size ? `a${size} ${size} 0 0 1 ${dx * size} ${dy * size}` : "";
  return (
    `M${px(x + tl)} ${px(y)}H${px(x + w - tr)}${corner(tr, 1, 1)}` +
    `V${px(y + h - br)}${corner(br, -1, 1)}H${px(x + bl)}${corner(bl, -1, -1)}` +
    `V${px(y + tl)}${corner(tl, 1, -1)}Z`
  );
}

/** A place on a circle. The angle is in radians, clockwise from 12 o'clock. */
export const onCircle = (cx: number, cy: number, r: number, angle: number): XY => ({
  x: cx + r * Math.sin(angle),
  y: cy - r * Math.cos(angle),
});

/** A piece of a pie or ring, with a gap of `gap` px to the next one. */
export function slicePath(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  start: number,
  end: number,
  gap = 0,
): string {
  const turn = end - start;
  if (turn >= 2 * Math.PI - 1e-6) {
    return circlePath(cx, cy, outer) + (inner > 0 ? circlePath(cx, cy, inner) : "");
  }
  // The gap has the same width everywhere, so it takes a larger angle further in.
  const trim = (r: number) => Math.min(turn / 2.2, r > 0 ? gap / 2 / r : 0);
  const large = (r: number) => (turn - 2 * trim(r) > Math.PI ? 1 : 0);
  const at = (r: number, angle: number) => {
    const p = onCircle(cx, cy, r, angle);
    return `${px(p.x)} ${px(p.y)}`;
  };
  const o = trim(outer);
  const arc = `M${at(outer, start + o)}A${px(outer)} ${px(outer)} 0 ${large(outer)} 1 ${at(outer, end - o)}`;
  if (inner <= 0) {
    const middle = start + turn / 2;
    return `${arc}L${at(Math.min(outer / 3, gap / 2 / Math.max(0.2, Math.sin(Math.min(turn, Math.PI) / 2))), middle)}Z`;
  }
  const i = trim(inner);
  return `${arc}L${at(inner, end - i)}A${px(inner)} ${px(inner)} 0 ${large(inner)} 0 ${at(inner, start + i)}Z`;
}

/** An open line along a circle, for a gauge. */
export function arcPath(cx: number, cy: number, r: number, start: number, end: number): string {
  if (end - start >= 2 * Math.PI - 1e-6) return circlePath(cx, cy, r);
  const from = onCircle(cx, cy, r, start);
  const to = onCircle(cx, cy, r, end);
  return `M${px(from.x)} ${px(from.y)}A${px(r)} ${px(r)} 0 ${end - start > Math.PI ? 1 : 0} 1 ${px(to.x)} ${px(to.y)}`;
}

export const CHART_CURVES = ["linear", "smooth", "step"] as const;
export type ChartCurve = (typeof CHART_CURVES)[number];

/**
 * A line through the points, without the "M" at the start. "smooth" is the
 * monotone cubic of Fritsch and Carlson: it never goes above a peak or below
 * a dip, so it doesn't show values that aren't there.
 */
function curveTo(points: readonly XY[], curve: ChartCurve): string {
  const at = (p: XY) => `${px(p.x)} ${px(p.y)}`;
  if (curve === "step") {
    return points
      .slice(1)
      .map((p, i) => {
        const middle = px((points[i]!.x + p.x) / 2);
        return `H${middle}V${px(p.y)}H${px(p.x)}`;
      })
      .join("");
  }
  if (curve === "linear" || points.length < 3) {
    return points
      .slice(1)
      .map((p) => `L${at(p)}`)
      .join("");
  }
  const slopes = points.slice(1).map((p, i) => (p.y - points[i]!.y) / (p.x - points[i]!.x || 1));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before === undefined) return after!;
    if (after === undefined) return before;
    if (before * after <= 0) return 0;
    const limit = 3 * Math.min(Math.abs(before), Math.abs(after));
    return Math.sign(before) * Math.min(limit, Math.abs(before + after) / 2);
  });
  return points
    .slice(1)
    .map((p, i) => {
      const from = points[i]!;
      const third = (p.x - from.x) / 3;
      const one = { x: from.x + third, y: from.y + third * tangents[i]! };
      const two = { x: p.x - third, y: p.y - third * tangents[i + 1]! };
      return `C${at(one)} ${at(two)} ${at(p)}`;
    })
    .join("");
}

export const curvePath = (points: readonly XY[], curve: ChartCurve): string =>
  points.length === 0 ? "" : `M${px(points[0]!.x)} ${px(points[0]!.y)}${curveTo(points, curve)}`;

/** The space between two lines. `bottom` has the same x values as `top`. */
export function areaPath(top: readonly XY[], bottom: readonly XY[], curve: ChartCurve): string {
  if (top.length === 0) return "";
  const back = [...bottom].reverse();
  return `${curvePath(top, curve)}L${px(back[0]!.x)} ${px(back[0]!.y)}${curveTo(back, curve)}Z`;
}

export const polygonPath = (points: readonly XY[]): string =>
  points.length === 0 ? "" : `${curvePath(points, "linear")}Z`;

export const CHART_MARKERS: readonly ChartMarker[] = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "cross",
  "star",
];

/** A dot in one of six forms, all with about the same amount of ink. */
export function markerPath(marker: ChartMarker, x: number, y: number, r: number): string {
  const around = (radii: readonly number[], turn = 0) =>
    polygonPath(
      radii.map((radius, i) => onCircle(x, y, radius * r, turn + (i / radii.length) * 2 * Math.PI)),
    );
  switch (marker) {
    case "circle":
      return circlePath(x, y, r);
    case "square":
      return around([1.25, 1.25, 1.25, 1.25], Math.PI / 4);
    case "diamond":
      return around([1.35, 1.35, 1.35, 1.35]);
    case "triangle":
      return around([1.45, 1.45, 1.45]);
    case "star":
      return around([1.55, 0.7, 1.55, 0.7, 1.55, 0.7, 1.55, 0.7, 1.55, 0.7]);
    case "cross": {
      const [a, b] = [1.25 * r, 0.42 * r];
      const steps: [number, number][] = [
        [-b, -a],
        [b, -a],
        [b, -b],
        [a, -b],
        [a, b],
        [b, b],
        [b, a],
        [-b, a],
        [-b, b],
        [-a, b],
        [-a, -b],
        [-b, -b],
      ];
      return polygonPath(steps.map(([dx, dy]) => ({ x: x + dx, y: y + dy })));
    }
  }
}

/** Is (x, y) in this piece of a ring? */
export function isInArc(
  x: number,
  y: number,
  arc: { x: number; y: number; inner: number; outer: number; start: number; end: number },
): boolean {
  const distance = Math.hypot(x - arc.x, y - arc.y);
  if (distance < arc.inner || distance > arc.outer) return false;
  const full = 2 * Math.PI;
  const angle = Math.atan2(x - arc.x, arc.y - y);
  const from = (((angle - arc.start) % full) + full) % full;
  return from <= clamp(arc.end - arc.start, 0, full);
}
