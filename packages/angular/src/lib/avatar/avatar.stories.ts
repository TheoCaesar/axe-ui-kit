import { AVATAR_COLORS, AVATAR_SHAPES, AVATAR_SIZES, AVATAR_STATUSES } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_AVATAR } from "./avatar";

// A small inline SVG "photo", so the stories work offline.
const photo =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#93c5fd"/><circle cx="40" cy="32" r="14" fill="#1e3a8a"/><rect x="16" y="52" width="48" height="30" rx="24" fill="#1e3a8a"/></svg>`,
  );

type Args = {
  name: string;
  src: string;
  size: (typeof AVATAR_SIZES)[number];
  shape: (typeof AVATAR_SHAPES)[number];
  color: (typeof AVATAR_COLORS)[number] | "auto";
  status: (typeof AVATAR_STATUSES)[number] | null;
};

const meta: Meta<Args> = {
  title: "Components/Avatar",
  args: { name: "Ada Lovelace", src: "", size: "md", shape: "circle", color: "auto", status: null },
  argTypes: {
    size: { control: "select", options: AVATAR_SIZES },
    shape: { control: "inline-radio", options: AVATAR_SHAPES },
    color: { control: "select", options: ["auto", ...AVATAR_COLORS] },
    status: { control: "select", options: [null, ...AVATAR_STATUSES] },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<nexa-avatar [name]="name" [src]="src" [size]="size" [shape]="shape" [color]="color" [status]="status" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Initials: Story = {};
export const Image: Story = { args: { src: photo } };
export const BrokenImage: Story = { args: { src: "/does-not-exist.png" } };
export const NoName: Story = { args: { name: "" } };
export const Square: Story = { args: { shape: "square" } };
export const Sizes: Story = {
  render: () => ({
    props: { sizes: AVATAR_SIZES },
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<div style="display: flex; gap: 12px; align-items: center">
      @for (s of sizes; track s) { <nexa-avatar name="Ada Lovelace" [size]="s" /> }
    </div>`,
  }),
};
export const AutoColors: Story = {
  render: () => ({
    props: {
      names: [
        "Ada Lovelace",
        "Alan Turing",
        "Grace Hopper",
        "Linus Torvalds",
        "Margaret Hamilton",
        "Tim Berners-Lee",
      ],
    },
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<div style="display: flex; gap: 12px">@for (n of names; track n) { <nexa-avatar [name]="n" /> }</div>`,
  }),
};
export const Status: Story = {
  render: () => ({
    props: { statuses: AVATAR_STATUSES, photo },
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<div style="display: flex; gap: 16px">
      @for (s of statuses; track s) { <nexa-avatar name="Ada Lovelace" [src]="photo" [status]="s" size="lg" /> }
    </div>`,
  }),
};
export const Group: Story = {
  render: () => ({
    props: {
      photo,
      names: ["Alan Turing", "Grace Hopper", "Linus Torvalds", "Margaret Hamilton", "Tim Berners-Lee"],
    },
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<nexa-avatar-group [max]="4" aria-label="Project members">
      <nexa-avatar name="Ada Lovelace" [src]="photo" />
      @for (n of names; track n) { <nexa-avatar [name]="n" /> }
    </nexa-avatar-group>`,
  }),
};

export const Bordered: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_AVATAR] },
    template: `<div style="display: flex; gap: 16px; align-items: flex-start">
      @for (bordered of [false, true]; track bordered) {
        <nexa-avatar [bordered]="bordered" name="Ada Lovelace" />
      }
    </div>`,
  }),
};
