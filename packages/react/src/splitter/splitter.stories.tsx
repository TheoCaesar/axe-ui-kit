import { SPLITTER_BREAKPOINTS, SPLITTER_HANDLES, SPLITTER_ORIENTATIONS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Splitter, SplitterPanel, type SplitterProps } from "./splitter";

const box = { padding: 16 };
const meta = {
  title: "Components/Splitter",
  parameters: { layout: "padded" },
  component: Splitter,
  args: { orientation: "horizontal", handle: "line", stackBelow: "never", bordered: true, disabled: false },
  argTypes: {
    orientation: { control: "inline-radio", options: SPLITTER_ORIENTATIONS },
    handle: { control: "inline-radio", options: SPLITTER_HANDLES },
    stackBelow: { control: "inline-radio", options: SPLITTER_BREAKPOINTS },
  },
  render: (args: SplitterProps) => (
    <div style={{ height: 280 }}>
      <Splitter {...args}>
        <SplitterPanel label="Folders" defaultSize={30} min={15} style={box}>
          Folders
        </SplitterPanel>
        <SplitterPanel min={20} style={box}>
          Messages
        </SplitterPanel>
      </Splitter>
    </div>
  ),
} satisfies Meta<typeof Splitter>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Drag the line, or use the arrow keys on it. Double-click puts it back. */
export const Default: Story = {};
export const BelowEachOther: Story = { args: { orientation: "vertical", handle: "grip" } };
/** Pull the first panel nearly shut, or press Enter on the line. */
export const CanBeClosed: Story = {
  args: { handle: "grip" },
  render: (args) => (
    <div style={{ height: 280 }}>
      <Splitter {...args}>
        <SplitterPanel label="Menu" defaultSize={25} min="160px" collapsible style={box}>
          Never narrower than 160 pixels
        </SplitterPanel>
        <SplitterPanel min={30} style={box}>
          Page
        </SplitterPanel>
        <SplitterPanel label="Details" defaultSize={25} min={15} max={40} collapsible style={box}>
          Details
        </SplitterPanel>
      </Splitter>
    </div>
  ),
};
export const InsideEachOther: Story = {
  render: (args) => (
    <div style={{ height: 320 }}>
      <Splitter {...args}>
        <SplitterPanel label="Files" defaultSize={25} style={box}>
          Files
        </SplitterPanel>
        <SplitterPanel>
          <Splitter orientation="vertical">
            <SplitterPanel label="Code" defaultSize={65} style={box}>
              Code
            </SplitterPanel>
            <SplitterPanel style={box}>Terminal</SplitterPanel>
          </Splitter>
        </SplitterPanel>
      </Splitter>
    </div>
  ),
};
/** Move it, and load the page again. */
export const Remembers: Story = { args: { storageKey: "nexa-story-splitter" } };
/** Make the window small: the panels go below each other. */
export const StacksOnAPhone: Story = { args: { stackBelow: "md" } };
