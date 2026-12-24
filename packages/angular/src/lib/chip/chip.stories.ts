import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES, CHIP_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAvatar } from "../avatar/avatar";
import { NexaButton } from "../button/button";
import { NEXA_CHIP } from "./chip";

type Args = {
  text: string;
  variant: (typeof CHIP_VARIANTS)[number];
  color: (typeof CHIP_COLORS)[number];
  size: (typeof CHIP_SIZES)[number];
  shape: (typeof CHIP_SHAPES)[number];
  selectable: boolean;
  removable: boolean;
  disabled: boolean;
};

const imports = [NEXA_CHIP, NexaAvatar, NexaButton];
const ROW = "display: flex; flex-wrap: wrap; align-items: center; gap: 8px";

const meta: Meta<Args> = {
  title: "Components/Chip",
  args: {
    text: "Design",
    variant: "subtle",
    color: "neutral",
    size: "md",
    shape: "pill",
    selectable: false,
    removable: false,
    disabled: false,
  },
  argTypes: {
    variant: { control: "select", options: CHIP_VARIANTS },
    color: { control: "select", options: CHIP_COLORS },
    size: { control: "select", options: CHIP_SIZES },
    shape: { control: "select", options: CHIP_SHAPES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<nexa-chip [variant]="variant" [color]="color" [size]="size" [shape]="shape" [selectable]="selectable"
      [removable]="removable" [disabled]="disabled">{{ text }}</nexa-chip>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
/** Every colour in every variant: as text, and as a filter that is on. */
export const Matrix: Story = {
  render: () => ({
    props: { variants: CHIP_VARIANTS, colors: CHIP_COLORS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 16px">
      @for (v of variants; track v) {
        <div style="display: grid; gap: 8px">
          <div style="${ROW}">
            @for (c of colors; track c) { <nexa-chip [variant]="v" [color]="c">{{ c }}</nexa-chip> }
          </div>
          <div style="${ROW}">
            @for (c of colors; track c) {
              <nexa-chip [variant]="v" [color]="c" selectable [selected]="true">{{ c }}</nexa-chip>
            }
          </div>
        </div>
      }
    </div>`,
  }),
};
export const SizesAndShapes: Story = {
  render: () => ({
    props: { shapes: CHIP_SHAPES, sizes: CHIP_SIZES },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 12px">
      @for (shape of shapes; track shape) {
        <div style="${ROW}">
          @for (s of sizes; track s) {
            <nexa-chip [size]="s" [shape]="shape" removable>
              <nexa-avatar nexaChipStart name="Ada Lovelace" />Ada Lovelace
            </nexa-chip>
          }
        </div>
      }
    </div>`,
  }),
};
export const Actions: Story = {
  render: () => ({
    props: { added: 0 },
    moduleMetadata: { imports },
    template: `<div style="${ROW}">
      <nexa-chip variant="outline" clickable (chipClick)="added = added + 1">Add ({{ added }})</nexa-chip>
      <nexa-chip variant="outline" href="#route">Show route</nexa-chip>
      <nexa-chip variant="outline" clickable disabled>Not possible</nexa-chip>
    </div>`,
  }),
};
/** One choice, and several. */
export const Filters: Story = {
  render: () => ({
    props: { size: ["m"], colors: ["red", "blue"] },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 16px">
      <nexa-chip-group aria-label="Size" selection="single" [allowEmpty]="false" [(value)]="size">
        <nexa-chip value="s">Small</nexa-chip>
        <nexa-chip value="m">Medium</nexa-chip>
        <nexa-chip value="l">Large</nexa-chip>
      </nexa-chip-group>
      <nexa-chip-group aria-label="Colour" selection="multiple" variant="outline" [(value)]="colors">
        <nexa-chip value="red">Red</nexa-chip>
        <nexa-chip value="green">Green</nexa-chip>
        <nexa-chip value="blue">Blue</nexa-chip>
        <nexa-chip value="pink" disabled>Pink</nexa-chip>
      </nexa-chip-group>
      <output>{{ size.join(", ") }} · {{ colors.join(", ") || "any colour" }}</output>
    </div>`,
  }),
};
/** With the keyboard: Tab to a ×, press Enter or Delete, and focus goes to the next tag. */
export const Removable: Story = {
  render: () => {
    const all = ["design", "docs", "react", "angular", "release"];
    const props = {
      tags: all,
      remove: (tag: string) => (props.tags = props.tags.filter((one) => one !== tag)),
      reset: () => (props.tags = all),
    };
    return {
      props: { state: props },
      moduleMetadata: { imports },
      template: `<div style="display: grid; gap: 16px; justify-items: start">
        <nexa-chip-group aria-label="Tags" shape="rounded">
          @for (tag of state.tags; track tag) {
            <nexa-chip removable (removed)="state.remove(tag)">{{ tag }}</nexa-chip>
          }
        </nexa-chip-group>
        <button nexaButton size="sm" variant="secondary" (click)="state.reset()">Reset</button>
      </div>`,
    };
  },
};
export const Scrolling: Story = {
  render: () => ({
    props: { topics: ["All", "Music", "Podcasts", "News", "Cooking", "Travel"] },
    moduleMetadata: { imports },
    template: `<div style="width: 280px">
      <nexa-chip-group aria-label="Topics" selection="single" overflow="scroll">
        @for (t of topics; track t) { <nexa-chip [value]="t">{{ t }}</nexa-chip> }
      </nexa-chip-group>
    </div>`,
  }),
};

export const Bordered: Story = {
  render: () => ({
    moduleMetadata: { imports: [NEXA_CHIP] },
    template: `<div style="display: flex; gap: 16px; align-items: flex-start">
      @for (bordered of [false, true]; track bordered) {
        <nexa-chip [bordered]="bordered" color="info">Design</nexa-chip>
      }
    </div>`,
  }),
};
