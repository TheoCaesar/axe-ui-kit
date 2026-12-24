import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  THEME_SWITCH_SIZES,
  THEME_SWITCH_VARIANTS,
  type ThemeSwitchSize,
  type ThemeSwitchVariant,
} from "@nexa-ui/core";
import { NexaBadge } from "../badge/badge";
import { NexaButton } from "../button/button";
import { NexaThemeSwitch } from "./theme-switch";

type Args = {
  variant: ThemeSwitchVariant;
  size: ThemeSwitchSize;
  showLabels: boolean;
  includeSystem: boolean;
  bordered: boolean;
};
/** These stories change only their own box, so the toolbar of Storybook keeps working. */
const meta: Meta<Args> = {
  title: "Components/Theme switch",
  args: { variant: "segmented", size: "md", showLabels: false, includeSystem: true, bordered: false },
  argTypes: {
    variant: { control: "inline-radio", options: THEME_SWITCH_VARIANTS },
    size: { control: "inline-radio", options: THEME_SWITCH_SIZES },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaBadge, NexaButton, NexaThemeSwitch] },
    template: `<div #box style="display: grid; gap: 16px; justify-items: center; padding: 32px; border-radius: var(--nexa-radius-lg); background: var(--nexa-color-page); color: var(--nexa-color-text)">
      <nexa-theme-switch [target]="box" [storageKey]="null" [variant]="variant" [size]="size"
        [showLabels]="showLabels" [includeSystem]="includeSystem" [bordered]="bordered" />
      <div style="display: flex; gap: 12px; align-items: center">
        <button nexaButton>Button</button> <span nexaBadge>Badge</span>
      </div>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Segmented: Story = {};
export const WithText: Story = { args: { showLabels: true } };
/** One button that goes round. */
export const Toggle: Story = { args: { variant: "toggle" } };
export const OnlyLightAndDark: Story = { args: { includeSystem: false } };
