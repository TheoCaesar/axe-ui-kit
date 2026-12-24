import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  WORKFLOW_LABELS,
  WORKFLOW_LINES,
  WORKFLOW_ORIENTATIONS,
  WORKFLOW_STATUSES,
  type WorkflowGraphOptions,
  type WorkflowStepInput,
} from "@nexa-ui/core";
import { NexaWorkflowGraph } from "./workflow-graph";

const pipeline: WorkflowStepInput[] = [
  { id: "code", label: "New commit", description: "Fix the login page", status: "success" },
  { id: "build", label: "Build", meta: "1m 12s", status: "success", after: ["code"] },
  { id: "unit", label: "Unit tests", meta: "48s", status: "success", after: ["build"] },
  { id: "browser", label: "Browser tests", meta: "3m 5s", status: "running", after: ["build"] },
  { id: "lint", label: "Check the code", meta: "20s", status: "failed", after: ["code"] },
  { id: "preview", label: "Preview website", status: "success", after: ["build"] },
  {
    id: "review",
    label: "Review",
    description: "Sam has to approve",
    status: "waiting",
    after: ["unit", "browser", "lint"],
  },
  { id: "deploy", label: "Deploy", status: "pending", after: ["review", "preview"] },
];
const expense: WorkflowStepInput[] = [
  { id: "form", label: "Fill in the form", status: "success", after: [{ id: "manager", label: "Changes" }] },
  { id: "manager", label: "Manager", description: "Checks the amount", status: "running", after: ["form"] },
  { id: "finance", label: "Finance", after: [{ id: "manager", label: "Above €500" }] },
  { id: "paid", label: "Paid", after: [{ id: "manager", label: "Up to €500" }, "finance"] },
];
const order: WorkflowStepInput[] = [
  { id: "ordered", label: "Ordered", meta: "Mon", status: "success" },
  { id: "paid", label: "Paid", meta: "Mon", status: "success", after: ["ordered"] },
  { id: "packed", label: "Packed", meta: "Tue", status: "success", after: ["paid"] },
  { id: "sent", label: "On its way", status: "running", after: ["packed"] },
  { id: "delivered", label: "Delivered", status: "pending", after: ["sent"] },
];
const statuses: WorkflowStepInput[] = WORKFLOW_STATUSES.map((status, i) => ({
  id: status,
  label: WORKFLOW_LABELS[status],
  status,
  after: i % 3 ? [WORKFLOW_STATUSES[i - 1]!] : [],
}));

type Args = WorkflowGraphOptions & { label: string; steps: WorkflowStepInput[]; bordered: boolean };

const template = (
  more = "",
) => `<nexa-workflow-graph [label]="label" [steps]="steps" [orientation]="orientation"
  [lines]="lines" [stepWidth]="stepWidth" [stepHeight]="stepHeight" [bordered]="bordered" ${more} />`;

const meta: Meta<Args> = {
  title: "Charts/Workflow graph",
  args: {
    label: "Release",
    steps: pipeline,
    orientation: "horizontal",
    lines: "curved",
    stepWidth: 208,
    stepHeight: 60,
    bordered: false,
  },
  argTypes: {
    orientation: { control: "select", options: WORKFLOW_ORIENTATIONS },
    lines: { control: "select", options: WORKFLOW_LINES },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaWorkflowGraph] },
    template: template(),
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** Point at a step to see what comes before and after it. */
export const Default: Story = {};
/** With choices, and a way back when something has to change. */
export const Approval: Story = { args: { label: "Expenses", steps: expense, stepWidth: 180 } };
export const Order: Story = { args: { label: "Your order", steps: order, orientation: "vertical" } };
export const Statuses: Story = { args: { label: "Statuses", steps: statuses } };
export const StraightLines: Story = { args: { lines: "straight", bordered: true } };

/** The steps are buttons, for example to show the log of a step. */
export const PressAStep: Story = {
  render: (args) => ({
    props: { ...args, picked: args.steps[0] },
    moduleMetadata: { imports: [NexaWorkflowGraph] },
    template: `${template('pressable [selectedId]="picked.id" (stepSelect)="picked = $event"')}
      <p aria-live="polite">You picked <b>{{ picked.label }}</b>. The arrow keys go along the lines.</p>`,
  }),
};
