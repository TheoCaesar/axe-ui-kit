import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { COMMAND_SIZES, type CommandItemInput, type CommandSize } from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NEXA_COMMAND_PALETTE } from "./command-palette";

type Args = { size: CommandSize; loading: boolean; closeOnSelect: boolean };
const imports = [NEXA_COMMAND_PALETTE, NexaButton];
const PATHS = {
  file: "M14 3H6v18h12V7zM14 3v4h4",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  chart: "M3 3v18h18M8 17v-5M13 17V8M18 17v-8",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M1 12h2M21 12h2",
};
const items: CommandItemInput[] = [
  {
    value: "new",
    label: "New file",
    group: "File",
    icon: PATHS.file,
    shortcut: "mod+shift+n",
    keywords: ["create"],
  },
  {
    value: "invite",
    label: "Invite people",
    description: "Send a link by email",
    group: "File",
    icon: PATHS.users,
  },
  { value: "archive", label: "Archive", group: "File", icon: PATHS.box, disabled: true },
  { value: "home", label: "Go to home", group: "Pages", icon: PATHS.home, href: "#home" },
  { value: "sales", label: "Go to sales", group: "Pages", icon: PATHS.chart, href: "#sales" },
  {
    value: "theme",
    label: "Change theme",
    group: "Settings",
    icon: PATHS.sun,
    placeholder: "Which theme?",
    items: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "Same as the computer" },
    ],
  },
];

const meta: Meta<Args> = {
  title: "Components/CommandPalette",
  args: { size: "md", loading: false, closeOnSelect: true },
  argTypes: { size: { control: "inline-radio", options: COMMAND_SIZES } },
  render: (args) => ({
    props: { ...args, items, last: "" },
    moduleMetadata: { imports },
    template: `
      <button nexaButton variant="secondary" (click)="palette.show()">
        Search <nexa-shortcut-keys keys="mod+k" />
      </button>
      <p>Last choice: {{ last || "none" }}</p>
      <nexa-command-palette #palette [items]="items" [size]="size" [loading]="loading"
        [closeOnSelect]="closeOnSelect" (itemSelect)="last = $event.item.label" />`,
  }),
};
export default meta;
type Story = StoryObj<Args>;

const show = (template: string, props: Record<string, unknown> = {}): Story => ({
  render: () => ({ props, moduleMetadata: { imports }, template }),
});

export const Playground: Story = {};

/** The same list without the dialog. */
export const InThePage: Story = show(
  `<div style="max-width: 480px"><nexa-command-menu [items]="items" /></div>`,
  { items },
);

export const Sizes: Story = show(
  `<div style="display: grid; gap: 16px; max-width: 480px">
    @for (size of sizes; track size) {
      <nexa-command-menu [size]="size" [items]="items" [labels]="{ title: size }">
        <ng-template nexaCommandFooter></ng-template>
      </nexa-command-menu>
    }
  </div>`,
  { items: items.slice(0, 2), sizes: COMMAND_SIZES },
);
