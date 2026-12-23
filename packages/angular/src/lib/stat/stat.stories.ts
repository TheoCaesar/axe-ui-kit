import {
  STAT_ALIGNS,
  STAT_CHANGE_VARIANTS,
  STAT_GOOD_WHEN,
  STAT_GROUP_VARIANTS,
  STAT_SIZES,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_STAT } from "./stat";

type Args = {
  label: string;
  value: number;
  change: number;
  helpText: string;
  size: (typeof STAT_SIZES)[number];
  align: (typeof STAT_ALIGNS)[number];
  goodWhen: (typeof STAT_GOOD_WHEN)[number];
  changeVariant: (typeof STAT_CHANGE_VARIANTS)[number];
  loading: boolean;
};

const imports = [NEXA_STAT];
const euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 };

const meta: Meta<Args> = {
  title: "Components/Stat",
  args: {
    label: "Revenue",
    value: 12480,
    change: 12.5,
    helpText: "since last month",
    size: "md",
    align: "start",
    goodWhen: "up",
    changeVariant: "plain",
    loading: false,
  },
  argTypes: {
    size: { control: "select", options: STAT_SIZES },
    align: { control: "select", options: STAT_ALIGNS },
    goodWhen: { control: "select", options: STAT_GOOD_WHEN },
    changeVariant: { control: "select", options: STAT_CHANGE_VARIANTS },
  },
  render: (args) => ({
    props: { ...args, euro },
    moduleMetadata: { imports },
    template: `<nexa-stat style="min-width: 200px" [label]="label" [value]="value" [format]="euro" [change]="change"
      [helpText]="helpText" [size]="size" [align]="align" [goodWhen]="goodWhen" [changeVariant]="changeVariant"
      [loading]="loading" />`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Sizes: Story = {
  render: () => ({
    props: { sizes: STAT_SIZES, euro },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 24px">
      @for (s of sizes; track s) {
        <nexa-stat [size]="s" [label]="s" [value]="12480" [format]="euro" [change]="12.5" helpText="since last month" />
      }
    </div>`,
  }),
};
export const Changes: Story = {
  parameters: { layout: "padded" },
  render: () => ({
    props: { variants: STAT_CHANGE_VARIANTS, euro },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 32px">
      @for (v of variants; track v) {
        <nexa-stat-group>
          <nexa-stat label="Up is good" [value]="820" [change]="4.2" [changeVariant]="v" />
          <nexa-stat label="Down is bad" [value]="640" [change]="-2" [changeVariant]="v" />
          <nexa-stat label="Down is good" [value]="184" unit="ms" [change]="-8" goodWhen="down" [changeVariant]="v" />
          <nexa-stat label="The same" [value]="12" [change]="0" [changeVariant]="v" />
          <nexa-stat label="In euros" [value]="9300" [format]="euro" [change]="-1200" [changeFormat]="euro" goodWhen="none"
            [changeVariant]="v" />
        </nexa-stat-group>
      }
    </div>`,
  }),
};
export const Groups: Story = {
  parameters: { layout: "padded" },
  render: () => ({
    props: { variants: STAT_GROUP_VARIANTS, euro },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 40px">
      @for (v of variants; track v) {
        <nexa-stat-group [variant]="v">
          <nexa-stat label="Visitors" [value]="48210" [change]="3.1" helpText="this week" />
          <nexa-stat label="Orders" [value]="1204" [change]="-1.4" helpText="this week" />
          <nexa-stat label="Revenue" [value]="12480" [format]="euro" [change]="12.5" helpText="this week" />
          <nexa-stat label="Average visit" value="3m 20s" helpText="no change" />
        </nexa-stat-group>
      }
    </div>`,
  }),
};
export const WithIconAndChart: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-stat label="Revenue" [value]="12480" [change]="12.5" helpText="since last month">
      <svg nexaStatIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
      </svg>
      <svg nexaStatChart viewBox="0 0 160 40" width="160" height="40" fill="none" stroke="var(--nexa-color-primary)"
        stroke-width="2" role="img" aria-label="Rising through the month">
        <path d="M2 34 22 30 42 32 62 22 82 25 102 14 122 17 142 8 158 4" />
      </svg>
    </nexa-stat>`,
  }),
};
export const Loading: Story = { args: { loading: true } };
