import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  STATUS_INDICATOR_COLORS,
  STATUS_INDICATOR_SIZES,
  STATUS_INDICATOR_VARIANTS,
  type StatusIndicatorColor,
  type StatusIndicatorSize,
  type StatusIndicatorVariant,
} from "@nexa-ui/core";
import { NEXA_STATUS_INDICATOR } from "./status-indicator";

type Args = {
  text: string;
  color: StatusIndicatorColor;
  variant: StatusIndicatorVariant;
  size: StatusIndicatorSize;
  pulse: boolean;
  showIcon: boolean;
  hideLabel: boolean;
  bordered: boolean;
};
const moduleMetadata = { imports: [NEXA_STATUS_INDICATOR] };

const meta: Meta<Args> = {
  title: "Components/Status indicator",
  args: {
    text: "Online",
    color: "success",
    variant: "plain",
    size: "md",
    pulse: false,
    showIcon: false,
    hideLabel: false,
    bordered: false,
  },
  argTypes: {
    color: { control: "select", options: STATUS_INDICATOR_COLORS },
    variant: { control: "inline-radio", options: STATUS_INDICATOR_VARIANTS },
    size: { control: "inline-radio", options: STATUS_INDICATOR_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<nexa-status-indicator [color]="color" [variant]="variant" [size]="size" [pulse]="pulse"
      [showIcon]="showIcon" [hideLabel]="hideLabel" [bordered]="bordered">{{ text }}</nexa-status-indicator>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
/** Something that is going on right now. */
export const Pulse: Story = { args: { pulse: true, text: "Live" } };
export const DotsAndIcons: Story = {
  render: (args) => ({
    props: {
      ...args,
      variants: STATUS_INDICATOR_VARIANTS,
      icons: [false, true],
      statuses: [
        ["neutral", "Draft"],
        ["primary", "In review"],
        ["accent", "Planned"],
        ["success", "Online"],
        ["warning", "Slow"],
        ["danger", "Down"],
        ["info", "Updating"],
      ],
    },
    moduleMetadata,
    template: `<div style="display: grid; grid-template-columns: repeat(4, auto); gap: 14px 28px">
      @for (status of statuses; track status) { @for (v of variants; track v) { @for (icon of icons; track icon) {
        <span><nexa-status-indicator [color]="status[0]" [variant]="v" [showIcon]="icon" [size]="size"
          [pulse]="pulse" [hideLabel]="hideLabel" [bordered]="bordered">{{ status[1] }}</nexa-status-indicator></span>
      } } }
    </div>`,
  }),
};
