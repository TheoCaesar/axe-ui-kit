import { THEME_SWITCH_SIZES, THEME_SWITCH_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ThemeSwitch, type ThemeSwitchProps } from "./theme-switch";

const meta = {
  title: "Components/Theme switch",
  component: ThemeSwitch,
  args: { variant: "segmented", size: "md", showLabels: false, includeSystem: true, bordered: false },
  argTypes: {
    variant: { control: "inline-radio", options: THEME_SWITCH_VARIANTS },
    size: { control: "inline-radio", options: THEME_SWITCH_SIZES },
  },
} satisfies Meta<ThemeSwitchProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** These stories change only their own box, so the toolbar of Storybook keeps working. */
function Demo(args: ThemeSwitchProps) {
  const [box, setBox] = useState<HTMLElement | null>(null);
  return (
    <div
      ref={setBox}
      style={{
        display: "grid",
        gap: 16,
        justifyItems: "center",
        padding: 32,
        borderRadius: "var(--nexa-radius-lg)",
        background: "var(--nexa-color-page)",
        color: "var(--nexa-color-text)",
      }}
    >
      {box && <ThemeSwitch {...args} target={box} storageKey={null} />}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <Button>Button</Button>
        <Badge>Badge</Badge>
      </div>
    </div>
  );
}
export const Segmented: Story = { render: (args) => <Demo {...args} /> };
export const WithText: Story = { args: { showLabels: true }, render: Segmented.render };
/** One button that goes round. */
export const Toggle: Story = { args: { variant: "toggle" }, render: Segmented.render };
export const OnlyLightAndDark: Story = { args: { includeSystem: false }, render: Segmented.render };
