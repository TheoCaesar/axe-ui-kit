import type { Meta, StoryObj } from "@storybook/react-vite";
import { AVATAR_COLORS, AVATAR_SHAPES, AVATAR_SIZES, AVATAR_STATUSES } from "@nexa-ui/core";
import { Avatar, AvatarGroup } from "./avatar";

// A small inline SVG "photo", so the stories work offline.
const photo =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#93c5fd"/><circle cx="40" cy="32" r="14" fill="#1e3a8a"/><rect x="16" y="52" width="48" height="30" rx="24" fill="#1e3a8a"/></svg>`,
  );

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: { name: "Ada Lovelace" },
  argTypes: {
    size: { control: "select", options: AVATAR_SIZES },
    shape: { control: "inline-radio", options: AVATAR_SHAPES },
    color: { control: "select", options: ["auto", ...AVATAR_COLORS] },
    status: { control: "select", options: [null, ...AVATAR_STATUSES] },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {};
export const Image: Story = { args: { src: photo } };
/** The image fails to load, so the initials stay. */
export const BrokenImage: Story = { args: { src: "/does-not-exist.png" } };
export const NoName: Story = { args: { name: undefined } };
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      {AVATAR_SIZES.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};
export const Square: Story = { args: { shape: "square" } };
/** "auto" gives each name its own stable colour. */
export const AutoColors: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12 }}>
      {[
        "Ada Lovelace",
        "Alan Turing",
        "Grace Hopper",
        "Linus Torvalds",
        "Margaret Hamilton",
        "Tim Berners-Lee",
      ].map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </div>
  ),
};
export const Status: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16 }}>
      {AVATAR_STATUSES.map((status) => (
        <Avatar key={status} name="Ada Lovelace" src={photo} status={status} size="lg" />
      ))}
    </div>
  ),
};
export const Group: Story = {
  render: () => (
    <AvatarGroup max={4} aria-label="Project members">
      <Avatar name="Ada Lovelace" src={photo} />
      <Avatar name="Alan Turing" />
      <Avatar name="Grace Hopper" />
      <Avatar name="Linus Torvalds" />
      <Avatar name="Margaret Hamilton" />
      <Avatar name="Tim Berners-Lee" />
    </AvatarGroup>
  ),
};
export const GroupSpacing: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      {(["sm", "md", "lg"] as const).map((spacing) => (
        <AvatarGroup key={spacing} spacing={spacing} size="sm" aria-label={`Spacing ${spacing}`}>
          <Avatar name="Ada Lovelace" />
          <Avatar name="Alan Turing" />
          <Avatar name="Grace Hopper" />
        </AvatarGroup>
      ))}
    </div>
  ),
};

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {[false, true].map((bordered) => (
        <Avatar key={String(bordered)} bordered={bordered} name="Ada Lovelace" />
      ))}
    </div>
  ),
};
