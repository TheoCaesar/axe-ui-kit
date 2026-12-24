import { SCROLLSPY_ORIENTATIONS, SCROLLSPY_SIZES, SCROLLSPY_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Scrollspy, type ScrollspyProps } from "./scrollspy";

const items = [
  { value: "install", label: "Install" },
  { value: "npm", label: "With npm", level: 2 },
  { value: "pnpm", label: "With pnpm", level: 2 },
  { value: "theme", label: "Pick a theme" },
  { value: "components", label: "Use the components" },
  { value: "help", label: "Get help" },
];

const meta = {
  title: "Components/Scrollspy",
  component: Scrollspy,
  args: { items, title: "On this page", variant: "line", size: "md", orientation: "vertical" },
  argTypes: {
    variant: { control: "inline-radio", options: SCROLLSPY_VARIANTS },
    size: { control: "inline-radio", options: SCROLLSPY_SIZES },
    orientation: { control: "inline-radio", options: SCROLLSPY_ORIENTATIONS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<ScrollspyProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const content = items.map(({ value, label, level }) => (
  <section key={value} style={{ minHeight: 360 }}>
    <h2 id={value} style={{ marginTop: 0, fontSize: level ? 18 : 24 }}>
      {label}
    </h2>
    <p style={{ lineHeight: 1.7 }}>
      Scroll, or press a link. The link of the part you are reading is marked.
    </p>
  </section>
));

export const NextToAnArticle: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: 48, alignItems: "flex-start" }}>
      <div style={{ flex: 1, maxWidth: 520 }}>{content}</div>
      <Scrollspy {...args} style={{ position: "sticky", top: 24, width: 220 }} />
    </div>
  ),
};
export const Pills: Story = { args: { variant: "pill" }, render: NextToAnArticle.render };
export const AboveAnArticle: Story = {
  args: { orientation: "horizontal", title: undefined, offset: 72 },
  render: (args) => (
    <div style={{ maxWidth: 640 }}>
      <Scrollspy
        {...args}
        style={{ position: "sticky", top: 0, zIndex: 1, background: "var(--nexa-color-page)" }}
      />
      {content}
    </div>
  ),
};
