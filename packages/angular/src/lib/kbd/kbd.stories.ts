import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { KBD_SIZES, KBD_VARIANTS, type KbdSize, type KbdVariant } from "@nexa-ui/core";
import { NexaKbd } from "./kbd";

type Args = { keys: string; size: KbdSize; variant: KbdVariant; bordered: boolean };
const moduleMetadata = { imports: [NexaKbd] };

const meta: Meta<Args> = {
  title: "Components/Kbd",
  args: { keys: "mod+k", size: "md", variant: "raised", bordered: false },
  argTypes: {
    size: { control: "inline-radio", options: KBD_SIZES },
    variant: { control: "inline-radio", options: KBD_VARIANTS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-kbd [keys]="keys" [size]="size" [variant]="variant" [bordered]="bordered" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

/** "mod" is ⌘ on a Mac and Ctrl elsewhere. */
export const Shortcut: Story = {};
export const Variants: Story = {
  render: (args) => ({
    props: { ...args, variants: KBD_VARIANTS, sizes: KBD_SIZES },
    moduleMetadata,
    template: `<div style="display: grid; gap: 16px">
      @for (v of variants; track v) {
        <div style="display: flex; gap: 16px; align-items: center">
          @for (s of sizes; track s) { <nexa-kbd keys="mod+shift+p" [variant]="v" [size]="s" [bordered]="bordered" /> }
        </div>
      }
    </div>`,
  }),
};
export const InText: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<p>
      Press <nexa-kbd [size]="size" [variant]="variant" [bordered]="bordered">Esc</nexa-kbd> to close, or
      <nexa-kbd keys="mod+enter" [size]="size" [variant]="variant" [bordered]="bordered" /> to send.
    </p>`,
  }),
};
