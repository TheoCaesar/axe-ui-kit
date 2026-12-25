import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { SPLITTER_BREAKPOINTS, SPLITTER_HANDLES, SPLITTER_ORIENTATIONS } from "@nexa-ui/core";
import { show } from "../finance/finance-story";
import { NEXA_SPLITTER } from "./splitter";

const imports = [...NEXA_SPLITTER];
const text = (words: string) => `<div style="padding: 16px">${words}</div>`;
const meta: Meta = {
  title: "Components/Splitter",
  parameters: { layout: "padded" },
  args: { orientation: "horizontal", handle: "line", stackBelow: "never", bordered: true, disabled: false },
  argTypes: {
    orientation: { control: "inline-radio", options: SPLITTER_ORIENTATIONS },
    handle: { control: "inline-radio", options: SPLITTER_HANDLES },
    stackBelow: { control: "inline-radio", options: SPLITTER_BREAKPOINTS },
  },
  render: show("nexa-splitter", {
    imports,
    around: "height: 280px",
    inside: `<nexa-splitter-panel label="Folders" defaultSize="30" min="15">${text("Folders")}</nexa-splitter-panel>
      <nexa-splitter-panel min="20">${text("Messages")}</nexa-splitter-panel>`,
  }),
};
export default meta;
type Story = StoryObj;

/** Drag the line, or use the arrow keys on it. Double-click puts it back. */
export const Default: Story = {};
export const BelowEachOther: Story = { args: { orientation: "vertical", handle: "grip" } };
/** Pull the first panel nearly shut, or press Enter on the line. */
export const CanBeClosed: Story = {
  args: { handle: "grip" },
  render: show("nexa-splitter", {
    imports,
    around: "height: 280px",
    inside: `<nexa-splitter-panel label="Menu" defaultSize="25" min="160px" collapsible>${text("Never narrower than 160 pixels")}</nexa-splitter-panel>
      <nexa-splitter-panel min="30">${text("Page")}</nexa-splitter-panel>
      <nexa-splitter-panel label="Details" defaultSize="25" min="15" max="40" collapsible>${text("Details")}</nexa-splitter-panel>`,
  }),
};
export const InsideEachOther: Story = {
  render: show("nexa-splitter", {
    imports,
    around: "height: 320px",
    inside: `<nexa-splitter-panel label="Files" defaultSize="25">${text("Files")}</nexa-splitter-panel>
      <nexa-splitter-panel><nexa-splitter orientation="vertical">
        <nexa-splitter-panel label="Code" defaultSize="65">${text("Code")}</nexa-splitter-panel>
        <nexa-splitter-panel>${text("Terminal")}</nexa-splitter-panel>
      </nexa-splitter></nexa-splitter-panel>`,
  }),
};
/** Move it, and load the page again. */
export const Remembers: Story = { args: { storageKey: "nexa-story-splitter" } };
/** Make the window small: the panels go below each other. */
export const StacksOnAPhone: Story = { args: { stackBelow: "md" } };
