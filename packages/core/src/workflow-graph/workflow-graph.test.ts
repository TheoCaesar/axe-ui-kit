import { describe, expect, it } from "vitest";
import {
  WORKFLOW_GRAPH_DEFAULTS,
  getWorkflowLayout,
  getWorkflowMove,
  getWorkflowPath,
  getWorkflowStepText,
  type WorkflowLayout,
  type WorkflowStepInput,
} from "./workflow-graph";

const pipeline: WorkflowStepInput[] = [
  { id: "build", label: "Build", status: "success" },
  { id: "unit", label: "Unit tests", after: ["build"], status: "success" },
  { id: "e2e", label: "Browser tests", after: ["build"], status: "running" },
  { id: "lint", label: "Lint" },
  { id: "deploy", label: "Deploy", after: ["unit", "e2e", { id: "lint", label: "Clean" }] },
];
const node = (layout: WorkflowLayout, id: string) => layout.nodes.find((one) => one.step.id === id)!;
const { stepWidth, stepHeight } = WORKFLOW_GRAPH_DEFAULTS;

describe("getWorkflowLayout", () => {
  it("puts a step one column after the last step it waits for", () => {
    const layout = getWorkflowLayout(pipeline);
    expect(layout.nodes.map((one) => [one.step.id, one.layer])).toEqual([
      ["build", 0],
      ["lint", 0],
      ["unit", 1],
      ["e2e", 1],
      ["deploy", 2],
    ]);
    expect(node(layout, "deploy").after).toEqual(["Unit tests", "Browser tests", "Lint"]);
    expect(layout.edges).toHaveLength(5);
    expect(layout.edges.find((one) => one.from === "lint")!.label!.text).toBe("Clean");
  });

  it("never puts boxes on top of each other, and keeps them in the drawing", () => {
    for (const orientation of ["horizontal", "vertical"] as const) {
      const steps = Array.from({ length: 24 }, (_, i): WorkflowStepInput => ({
        id: String(i),
        label: `Step ${i}`,
        after: [i - 3, i - 5, i - 9].filter((one) => one >= 0 && (i * one) % 4 !== 1).map(String),
      }));
      const { nodes, width, height } = getWorkflowLayout(steps, { orientation });
      for (const [i, a] of nodes.entries()) {
        expect(a.x).toBeGreaterThanOrEqual(0);
        expect(a.y).toBeGreaterThanOrEqual(0);
        expect(a.x + stepWidth).toBeLessThanOrEqual(width);
        expect(a.y + stepHeight).toBeLessThanOrEqual(height);
        for (const b of nodes.slice(i + 1)) {
          const apart = Math.abs(a.x - b.x) >= stepWidth || Math.abs(a.y - b.y) >= stepHeight;
          expect(apart, `${a.step.id} and ${b.step.id}`).toBe(true);
        }
      }
    }
  });

  it("changes the order when that makes fewer lines cross", () => {
    const layout = getWorkflowLayout([
      { id: "a", label: "A" },
      { id: "b", label: "B" },
      { id: "x", label: "X", after: ["b"] },
      { id: "y", label: "Y", after: ["a"] },
    ]);
    expect(node(layout, "y").y).toBeLessThan(node(layout, "x").y);
  });

  it("draws a line back for a circle, and ignores steps that aren't there", () => {
    const layout = getWorkflowLayout([
      { id: "draft", label: "Draft", after: [{ id: "review", label: "Changes" }] },
      { id: "review", label: "Review", after: ["draft", "gone", "review"] },
    ]);
    expect(layout.nodes.map((one) => one.step.id)).toEqual(["draft", "review"]);
    expect(layout.edges.map((one) => [one.id, one.back])).toEqual([
      ["draft>review", false],
      ["review>draft", true],
    ]);
    expect(getWorkflowLayout([]).nodes).toEqual([]);
  });
});

describe("walking through the graph", () => {
  const layout = getWorkflowLayout(pipeline);
  it("goes along the lines, and to the neighbours", () => {
    expect(getWorkflowMove("ArrowRight", "build", layout)).toBe("unit");
    expect(getWorkflowMove("ArrowLeft", "e2e", layout)).toBe("build");
    expect(getWorkflowMove("ArrowDown", "unit", layout)).toBe("e2e");
    expect(getWorkflowMove("ArrowDown", "e2e", layout)).toBeNull();
    expect(getWorkflowMove("End", "build", layout)).toBe("deploy");
    expect(getWorkflowMove("ArrowDown", "build", layout, "vertical")).toBe("unit");
    expect(getWorkflowMove("Tab", "build", layout)).toBeNull();
  });
  it("lights up what comes before and after", () => {
    const { steps, edges } = getWorkflowPath(layout.edges, "unit");
    expect([...steps].sort()).toEqual(["build", "deploy", "unit"]);
    expect(edges.size).toBe(2);
  });
  it("says the status and what comes before", () => {
    expect(getWorkflowStepText(node(layout, "e2e"))).toBe("Running, after Build");
  });
});
