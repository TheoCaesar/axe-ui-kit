import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkipLink, VisuallyHidden, type SkipLinkProps } from "./skip-link";

const meta = {
  title: "Components/Skip link",
  component: SkipLink,
  args: { href: "#main-content", children: "Skip to content" },
  parameters: { layout: "padded" },
} satisfies Meta<SkipLinkProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click in the page and press Tab: the link shows up. Enter jumps past the menu. */
export const PressTabToSeeIt: Story = {
  render: (args) => (
    <div>
      <SkipLink {...args} />
      <nav style={{ display: "flex", gap: 16 }}>
        <a href="#home">Home</a>
        <a href="#prices">Prices</a>
        <a href="#help">Help</a>
      </nav>
      <main id="main-content" style={{ marginTop: 24 }}>
        <h1>Content</h1>
        <p>Click here, and press Shift+Tab a few times to reach the link.</p>
      </main>
    </div>
  ),
};
/** Text that only screen readers say. */
export const HiddenText: Story = {
  render: () => (
    <p>
      A screen reader says &ldquo;3 new messages&rdquo; here: 3<VisuallyHidden> new messages</VisuallyHidden>
    </p>
  ),
};
