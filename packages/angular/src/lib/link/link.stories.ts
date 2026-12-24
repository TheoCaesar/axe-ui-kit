import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  BUTTON_VARIANTS,
  LINK_COLORS,
  LINK_UNDERLINES,
  type LinkColor,
  type LinkUnderline,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaLink } from "./link";

type Args = { color: LinkColor; underline: LinkUnderline; external: boolean; disabled: boolean };
const moduleMetadata = { imports: [NexaButton, NexaLink] };
const inputs = `[color]="color" [underline]="underline" [disabled]="disabled"`;

const meta: Meta<Args> = {
  title: "Components/Link",
  args: { color: "primary", underline: "always", external: false, disabled: false },
  argTypes: {
    color: { control: "inline-radio", options: LINK_COLORS },
    underline: { control: "inline-radio", options: LINK_UNDERLINES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<a nexaLink href="#prices" ${inputs} [external]="external">See our prices</a>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
/** In a sentence, keep the line: colour alone doesn't tell everybody that it is a link. */
export const InText: Story = {
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<p style="max-width: 420px; line-height: 1.6">
      You can change your plan at any time.
      <a nexaLink href="#prices" ${inputs} [external]="external">See our prices</a> or read
      <a nexaLink href="https://example.com" external ${inputs}>how billing works</a>.
    </p>`,
  }),
};
export const ColorsAndUnderlines: Story = {
  render: (args) => ({
    props: { ...args, colors: LINK_COLORS, underlines: LINK_UNDERLINES },
    moduleMetadata,
    template: `<div style="display: grid; grid-template-columns: repeat(3, auto); gap: 12px 32px">
      @for (c of colors; track c) { @for (u of underlines; track u) {
        <a nexaLink href="#prices" [color]="c" [underline]="u" [external]="external" [disabled]="disabled">{{ c }}, {{ u }}</a>
      } }
    </div>`,
  }),
};
/** `<a nexaButton>` looks like a button and goes to a page. A button does something on this page. */
export const LooksLikeAButton: Story = {
  render: (args) => ({
    props: { ...args, variants: BUTTON_VARIANTS },
    moduleMetadata,
    template: `<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center">
      @for (variant of variants; track variant) {
        <a nexaButton href="#start" [variant]="variant" [disabled]="disabled">{{ variant }} link</a>
      }
      <button nexaButton>A real button</button>
    </div>`,
  }),
};
