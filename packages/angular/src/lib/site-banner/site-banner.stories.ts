import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  SITE_BANNER_ALIGNS,
  SITE_BANNER_COLORS,
  SITE_BANNER_VARIANTS,
  type SiteBannerAlign,
  type SiteBannerColor,
  type SiteBannerVariant,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaLink } from "../link/link";
import { NEXA_SITE_BANNER } from "./site-banner";

type Args = {
  color: SiteBannerColor;
  variant: SiteBannerVariant;
  align: SiteBannerAlign;
  closable: boolean;
  sticky: boolean;
  bordered: boolean;
};
const moduleMetadata = { imports: [NEXA_SITE_BANNER, NexaButton, NexaLink] };
const inputs = `[align]="align" [closable]="closable" [sticky]="sticky" [bordered]="bordered"`;
const action = `<a nexaLink nexaSiteBannerAction color="inherit" href="#news">See what is new</a>`;

const meta: Meta<Args> = {
  title: "Components/Site banner",
  args: {
    color: "primary",
    variant: "solid",
    align: "center",
    closable: true,
    sticky: false,
    bordered: false,
  },
  argTypes: {
    color: { control: "select", options: SITE_BANNER_COLORS },
    variant: { control: "inline-radio", options: SITE_BANNER_VARIANTS },
    align: { control: "inline-radio", options: SITE_BANNER_ALIGNS },
  },
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {
  render: (args) => ({
    props: { ...args, rounds: [0] },
    moduleMetadata,
    template: `@for (round of rounds; track round) {
        <nexa-site-banner [color]="color" [variant]="variant" ${inputs}>Version 2 is out, with 33 new components. ${action}</nexa-site-banner>
      }
      <div style="padding: 24px">
        <button nexaButton variant="secondary" (click)="rounds = [rounds[0] + 1]">Show it again</button>
      </div>`,
  }),
};
export const Colors: Story = {
  render: (args) => ({
    props: { ...args, colors: SITE_BANNER_COLORS, variants: SITE_BANNER_VARIANTS },
    moduleMetadata,
    template: `<div style="display: grid; gap: 12px; padding: 12px 0">
      @for (v of variants; track v) { @for (c of colors; track c) {
        <nexa-site-banner [color]="c" [variant]="v" ${inputs}>{{ c }}, {{ v }} ${action}</nexa-site-banner>
      } }
    </div>`,
  }),
};
