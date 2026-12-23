import { signal } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  KANBAN_SIZES,
  KANBAN_VARIANTS,
  type KanbanCardInput,
  type KanbanColumnInput,
  type KanbanOptions,
} from "@nexa-ui/core";
import { NexaAvatar } from "../avatar/avatar";
import { NEXA_KANBAN } from "./kanban";

const columns: readonly KanbanColumnInput[] = [
  {
    value: "todo",
    title: "To do",
    color: "neutral",
    cards: [
      {
        value: "login",
        title: "Login page",
        description: "With a link for a new password",
        labels: [{ text: "Design", color: "info" }],
      },
      {
        value: "emails",
        title: "Welcome emails",
        labels: [{ text: "Copy" }, { text: "Later", color: "warning" }],
      },
      { value: "contract", title: "Sign the contract", description: "Locked", disabled: true },
    ],
  },
  {
    value: "doing",
    title: "Doing",
    color: "primary",
    limit: 2,
    cards: [
      { value: "search", title: "Search", labels: [{ text: "Bug", color: "danger" }] },
      { value: "payments", title: "Payments", description: "Cards and bank transfer" },
    ],
  },
  { value: "review", title: "Review", color: "warning", cards: [] },
  {
    value: "done",
    title: "Done",
    color: "success",
    cards: [{ value: "logo", title: "New logo", labels: [{ text: "Design", color: "info" }] }],
  },
];
const many: readonly KanbanColumnInput[] = [
  {
    value: "backlog",
    title: "Backlog",
    cards: Array.from({ length: 14 }, (_, i) => ({ value: `task-${i + 1}`, title: `Task ${i + 1}` })),
  },
  { value: "next", title: "Next", cards: [] },
];

interface Args extends Required<KanbanOptions> {
  columns: readonly KanbanColumnInput[];
  height?: number;
}
const imports = [...NEXA_KANBAN, NexaAvatar];

const meta: Meta<Args> = {
  title: "Components/Kanban",
  parameters: { layout: "padded" },
  args: {
    columns,
    size: "md",
    variant: "filled",
    reorderColumns: false,
    enforceLimits: false,
    readOnly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: KANBAN_SIZES },
    variant: { control: "inline-radio", options: KANBAN_VARIANTS },
    columns: { control: false },
  },
  render: ({ columns, ...args }) => ({
    props: { height: undefined, ...args, board: signal(columns) },
    moduleMetadata: { imports },
    template: `<nexa-kanban
      ariaLabel="Tasks"
      [(columns)]="board"
      [size]="size"
      [variant]="variant"
      [reorderColumns]="reorderColumns"
      [enforceLimits]="enforceLimits"
      [readOnly]="readOnly"
      [height]="height"
    />`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: () => Record<string, unknown>): Story => ({
  render: () => ({ props: props(), moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

export const Variants: Story = show(
  `<div style="display: grid; gap: 24px">
    @for (variant of variants; track variant) {
      <nexa-kanban size="sm" [ariaLabel]="variant" [variant]="variant" [columns]="columns" />
    }
  </div>`,
  () => ({ variants: KANBAN_VARIANTS, columns }),
);

/** Columns move by their header, or with the keyboard on the dots. */
export const MovingColumns: Story = { args: { reorderColumns: true } };

/** "Doing" is full and refuses more. */
export const Limits: Story = { args: { enforceLimits: true } };

/** Hold a card near the top or bottom to scroll. */
export const LongColumns: Story = { args: { columns: many, height: 360 } };

export const PressAndAdd: Story = show(
  `<div style="display: grid; gap: 12px">
    <nexa-kanban
      ariaLabel="Tasks"
      pressable
      addable
      [(columns)]="board"
      (cardPress)="open($event.card)"
      (cardAdd)="add($event)"
    />
    <span>{{ last() }}</span>
  </div>`,
  () => {
    const board = signal(columns);
    const last = signal("Press a card");
    return {
      board,
      last,
      open: (card: KanbanCardInput) => last.set(`Opened ${card.title}`),
      add: (column: KanbanColumnInput) =>
        board.update((now) =>
          now.map((other) =>
            other === column
              ? { ...other, cards: [...other.cards, { value: `new-${Date.now()}`, title: "New card" }] }
              : other,
          ),
        ),
    };
  },
);

export const OwnCards: Story = show(
  `<nexa-kanban ariaLabel="Tasks" [columns]="columns">
    <ng-template nexaKanbanCard let-card>
      <span style="display: flex; align-items: center; gap: 8px">
        <nexa-avatar [name]="card.title" size="sm" />
        {{ card.title }}
      </span>
    </ng-template>
    <ng-template nexaKanbanActions let-column>
      <small>{{ column.cards.length > 2 ? "Busy" : "Quiet" }}</small>
    </ng-template>
  </nexa-kanban>`,
  () => ({ columns }),
);
