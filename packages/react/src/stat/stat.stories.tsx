import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  STAT_ALIGNS,
  STAT_CHANGE_VARIANTS,
  STAT_GOOD_WHEN,
  STAT_GROUP_VARIANTS,
  STAT_SIZES,
} from "@nexa-ui/core";
import { Stat, StatGroup } from "./stat";

const EURO = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

const meta = {
  title: "Components/Stat",
  component: Stat,
  args: { label: "Revenue", value: 12480, format: EURO, change: 12.5, helpText: "since last month" },
  argTypes: {
    size: { control: "select", options: STAT_SIZES },
    align: { control: "select", options: STAT_ALIGNS },
    goodWhen: { control: "select", options: STAT_GOOD_WHEN },
    changeVariant: { control: "select", options: STAT_CHANGE_VARIANTS },
  },
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: 24 }}>
      {STAT_SIZES.map((size) => (
        <Stat key={size} {...args} size={size} label={size} />
      ))}
    </div>
  ),
};
export const Changes: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gap: 32 }}>
      {STAT_CHANGE_VARIANTS.map((changeVariant) => (
        <StatGroup key={changeVariant}>
          <Stat label="Up is good" value={820} change={4.2} changeVariant={changeVariant} />
          <Stat label="Down is bad" value={640} change={-2} changeVariant={changeVariant} />
          <Stat
            label="Down is good"
            value={184}
            unit="ms"
            change={-8}
            goodWhen="down"
            changeVariant={changeVariant}
          />
          <Stat label="The same" value={12} change={0} changeVariant={changeVariant} />
          <Stat
            label="In euros"
            value={9300}
            format={EURO}
            change={-1200}
            changeFormat={EURO}
            goodWhen="none"
            changeVariant={changeVariant}
          />
        </StatGroup>
      ))}
    </div>
  ),
};
export const Groups: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gap: 40 }}>
      {STAT_GROUP_VARIANTS.map((variant) => (
        <StatGroup key={variant} variant={variant}>
          <Stat label="Visitors" value={48210} change={3.1} helpText="this week" />
          <Stat label="Orders" value={1204} change={-1.4} helpText="this week" />
          <Stat label="Revenue" value={12480} format={EURO} change={12.5} helpText="this week" />
          <Stat label="Average visit" value="3m 20s" helpText="no change" />
        </StatGroup>
      ))}
    </div>
  ),
};
export const WithIconAndChart: Story = {
  args: {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
      </svg>
    ),
    chart: (
      <svg
        viewBox="0 0 160 40"
        width="160"
        height="40"
        fill="none"
        stroke="var(--nexa-color-primary)"
        strokeWidth="2"
        role="img"
        aria-label="Rising through the month"
      >
        <path d="M2 34 22 30 42 32 62 22 82 25 102 14 122 17 142 8 158 4" />
      </svg>
    ),
  },
};
export const Loading: Story = { args: { loading: true, style: { width: 200 } } };
export const OtherLanguage: Story = { args: { label: "Umsatz", helpText: "seit Mai", locale: "de-DE" } };
