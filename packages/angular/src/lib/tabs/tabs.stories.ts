import {
  TABS_ACTIVATION_MODES,
  TABS_ICON_POSITIONS,
  TABS_ORIENTATIONS,
  TABS_RADII,
  TABS_SIZES,
  TABS_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NEXA_TABS } from "./tabs";

type Args = {
  radius?: string | number;
  variant: (typeof TABS_VARIANTS)[number];
  size: (typeof TABS_SIZES)[number];
  orientation: (typeof TABS_ORIENTATIONS)[number];
  activationMode: (typeof TABS_ACTIVATION_MODES)[number];
  fitted: boolean;
  loop: boolean;
  dir: "ltr" | "rtl";
  iconPosition: (typeof TABS_ICON_POSITIONS)[number];
};

const meta: Meta<Args> = {
  title: "Components/Tabs",
  parameters: { layout: "padded" },
  args: {
    variant: "line",
    size: "md",
    orientation: "horizontal",
    activationMode: "automatic",
    fitted: false,
    loop: true,
    dir: "ltr",
    iconPosition: "start",
  },
  argTypes: {
    variant: { control: "select", options: TABS_VARIANTS },
    size: { control: "select", options: TABS_SIZES },
    radius: { control: "select", options: TABS_RADII },
    orientation: { control: "inline-radio", options: TABS_ORIENTATIONS },
    activationMode: { control: "inline-radio", options: TABS_ACTIVATION_MODES },
    dir: { control: "inline-radio", options: ["ltr", "rtl"] },
    iconPosition: { control: "inline-radio", options: TABS_ICON_POSITIONS },
  },
  render: (args) => ({
    props: { radius: undefined, ...args, value: undefined },
    moduleMetadata: { imports: [NEXA_TABS] },
    template: `
      <nexa-tabs [(value)]="value" [variant]="variant" [size]="size" [radius]="radius" [orientation]="orientation"
        [activationMode]="activationMode" [fitted]="fitted" [loop]="loop" [dir]="dir">
        <div nexaTabList aria-label="Account settings">
          <button nexaTab value="profile">Profile</button>
          <button nexaTab value="password">Password</button>
          <button nexaTab value="billing" disabled>Billing</button>
          <button nexaTab value="team">Team</button>
        </div>
        <div nexaTabPanel value="profile">Your name, photo and bio.</div>
        <div nexaTabPanel value="password">Change your password here.</div>
        <div nexaTabPanel value="billing">Billing is disabled on this plan.</div>
        <div nexaTabPanel value="team">Invite people to your team.</div>
      </nexa-tabs>
      <p>value: {{ value ?? "(first enabled tab)" }}</p>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Line: Story = {};
export const Enclosed: Story = { args: { variant: "enclosed" } };
export const Pills: Story = { args: { variant: "pills" } };
export const Square: Story = { args: { variant: "square" } };
/** `radius` takes a name, a number of px, or a CSS size. */
export const SquareSharp: Story = { args: { variant: "square", radius: "none" } };
export const SquareRounder: Story = { args: { variant: "square", radius: 12 } };
export const Vertical: Story = { args: { orientation: "vertical" } };
export const Fitted: Story = { args: { fitted: true } };
/** Arrow keys only move focus; press Enter or Space to open a tab. */
export const ManualActivation: Story = { args: { activationMode: "manual" } };
export const RightToLeft: Story = { args: { dir: "rtl" } };
export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };

// Small inline icons so the stories need no icon library. Any SVG or icon component works.
const icon = (d: string) =>
  `<svg nexaTabIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" /></svg>`;
const folders = [
  {
    value: "inbox",
    label: "Inbox",
    d: "M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v7H2v-7z",
    badge: `[count]="12"`,
  },
  { value: "sent", label: "Sent", d: "M22 2 11 13M22 2l-7 20-4-9-9-4z", badge: "" },
  {
    value: "starred",
    label: "Starred",
    d: "m12 2 3 7 7 .5-5.5 4.5 2 7.5L12 17l-6.5 4.5 2-7.5L2 9.5 9 9z",
    badge: `[count]="128"`,
  },
  { value: "trash", label: "Trash", d: "M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15", badge: "text" },
];

const mailTabs =
  (iconOnly = false) =>
  (args: Args) => ({
    props: args,
    moduleMetadata: { imports: [NEXA_TABS] },
    template: `
    <nexa-tabs [variant]="variant" [size]="size" [orientation]="orientation" [fitted]="fitted" [iconPosition]="iconPosition">
      <div nexaTabList aria-label="Mail folders">
        ${folders
          .map((f) => {
            const badge =
              f.badge === "text"
                ? `<span nexaTabBadge>New</span>`
                : f.badge
                  ? `<span nexaTabBadge ${f.badge}></span>`
                  : "";
            return iconOnly
              ? `<button nexaTab value="${f.value}" iconOnly aria-label="${f.label}">${icon(f.d)}${badge}</button>`
              : `<button nexaTab value="${f.value}">${icon(f.d)}${f.label}${badge}</button>`;
          })
          .join("")}
      </div>
      ${folders.map((f) => `<div nexaTabPanel value="${f.value}">${f.label} folder</div>`).join("")}
    </nexa-tabs>`,
  });

/** Icons before the labels, with badges. 128 shows as "99+". */
export const WithIconsAndBadges: Story = { args: { iconPosition: "start" }, render: mailTabs() };
/** iconPosition="top": the MUI / Material "stacked" look. Badges move to the corner. */
export const IconsOnTop: Story = { args: { iconPosition: "top", fitted: true }, render: mailTabs() };
export const IconsWithPills: Story = {
  args: { variant: "pills", iconPosition: "start" },
  render: mailTabs(),
};
/** Icon-only tabs need an aria-label each; the icon itself is hidden from screen readers. */
export const IconOnly: Story = { args: { iconPosition: "start" }, render: mailTabs(true) };
