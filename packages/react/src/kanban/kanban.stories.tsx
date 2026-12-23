import { KANBAN_SIZES, KANBAN_VARIANTS, type KanbanColumnInput } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Kanban } from "./kanban";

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

const meta = {
  title: "Components/Kanban",
  component: Kanban,
  parameters: { layout: "padded" },
  args: {
    "aria-label": "Tasks",
    defaultColumns: columns,
    size: "md",
    variant: "filled",
    reorderColumns: false,
    enforceLimits: false,
    readOnly: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: KANBAN_SIZES },
    variant: { control: "inline-radio", options: KANBAN_VARIANTS },
  },
} satisfies Meta<typeof Kanban>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {KANBAN_VARIANTS.map((variant) => (
        <Kanban key={variant} aria-label={variant} variant={variant} size="sm" defaultColumns={columns} />
      ))}
    </div>
  ),
};

/** Columns move by their header, or with the keyboard on the dots. */
export const MovingColumns: Story = { args: { reorderColumns: true } };

/** "Doing" is full and refuses more. */
export const Limits: Story = { args: { enforceLimits: true } };

/** Hold a card near the top or bottom to scroll. */
export const LongColumns: Story = { args: { defaultColumns: many, height: 360 } };

function EditableDemo() {
  const [board, setBoard] = useState(columns);
  const [last, setLast] = useState("Press a card");
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Kanban
        aria-label="Tasks"
        columns={board}
        onColumnsChange={setBoard}
        onCardPress={(card) => setLast(`Opened ${card.title}`)}
        onAddCard={(column) =>
          setBoard(
            board.map((other) =>
              other === column
                ? { ...other, cards: [...other.cards, { value: `new-${Date.now()}`, title: "New card" }] }
                : other,
            ),
          )
        }
      />
      <span>{last}</span>
    </div>
  );
}
export const PressAndAdd: Story = { render: () => <EditableDemo /> };

export const OwnCards: Story = {
  render: () => (
    <Kanban
      aria-label="Tasks"
      defaultColumns={columns}
      renderCard={(card) => (
        <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar name={card.title} size="sm" />
          {card.title}
        </span>
      )}
      renderColumnActions={(column) => <small>{column.cards.length > 2 ? "Busy" : "Quiet"}</small>}
    />
  ),
};
