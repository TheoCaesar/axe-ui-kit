import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaSkipLink, NexaVisuallyHidden } from "./skip-link";

const moduleMetadata = { imports: [NexaSkipLink, NexaVisuallyHidden] };
const meta: Meta = { title: "Components/Skip link", parameters: { layout: "padded" } };

export default meta;
type Story = StoryObj;

/** Click in the page and press Tab: the link shows up. Enter jumps past the menu. */
export const PressTabToSeeIt: Story = {
  render: () => ({
    moduleMetadata,
    template: `
      <a nexaSkipLink href="#main-content"></a>
      <nav style="display: flex; gap: 16px">
        <a href="#home">Home</a> <a href="#prices">Prices</a> <a href="#help">Help</a>
      </nav>
      <main id="main-content" style="margin-top: 24px">
        <h1>Content</h1>
        <p>Click here, and press Shift+Tab a few times to reach the link.</p>
      </main>`,
  }),
};
/** Text that only screen readers say. */
export const HiddenText: Story = {
  render: () => ({
    moduleMetadata,
    template: `<p>A screen reader says "3 new messages" here: 3<span nexaVisuallyHidden> new messages</span></p>`,
  }),
};
