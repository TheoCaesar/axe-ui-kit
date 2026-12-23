import { LIST_MARKERS, LIST_SIZES, LIST_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAvatar } from "../avatar/avatar";
import { NexaBadge } from "../badge/badge";
import { NexaButton } from "../button/button";
import { NEXA_LIST } from "./list";

type Args = {
  variant: (typeof LIST_VARIANTS)[number];
  size: (typeof LIST_SIZES)[number];
  marker: (typeof LIST_MARKERS)[number];
  divided: boolean;
};

const imports = [NEXA_LIST, NexaAvatar, NexaBadge, NexaButton];
const PEOPLE = [
  { name: "Ada Lovelace", role: "Mathematician" },
  { name: "Grace Hopper", role: "Rear admiral" },
  { name: "Alan Turing", role: "Computer scientist" },
];

const meta: Meta<Args> = {
  title: "Components/List",
  args: { variant: "plain", size: "md", marker: "none", divided: false },
  argTypes: {
    variant: { control: "select", options: LIST_VARIANTS },
    size: { control: "select", options: LIST_SIZES },
    marker: { control: "select", options: LIST_MARKERS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: { ...args, people: PEOPLE },
    moduleMetadata: { imports },
    template: `<ul nexaList style="max-width: 420px" [variant]="variant" [size]="size" [marker]="marker" [divided]="divided">
      @for (p of people; track p.name) {
        <li nexaListItem [description]="p.role"><nexa-avatar nexaListStart [name]="p.name" />{{ p.name }}</li>
      }
    </ul>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { variants: LIST_VARIANTS, sizes: LIST_SIZES },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 24px; max-width: 420px">
      @for (v of variants; track v) {
        @for (s of sizes; track s) {
          <ul nexaList [variant]="v" [size]="s" [divided]="v === 'outline'">
            <li nexaListItem>{{ v }} · {{ s }}<span nexaListEnd>Today</span></li>
            <li nexaListItem clickable selected>Selected<span nexaListEnd>Yesterday</span></li>
            <li nexaListItem clickable>Button<span nexaListEnd>Monday</span></li>
          </ul>
        }
      }
    </div>`,
  }),
};
export const Pressable: Story = {
  render: () => ({
    props: { open: "Inbox", folders: ["Inbox", "Sent", "Archive"] },
    moduleMetadata: { imports },
    template: `<ul nexaList aria-label="Folders" style="max-width: 420px">
      @for (f of folders; track f) {
        <li nexaListItem clickable [selected]="open === f" (itemClick)="open = f">
          {{ f }}
          @if (f === "Inbox") { <span nexaListEnd nexaBadge color="primary">4</span> }
        </li>
      }
      <li nexaListItem clickable disabled>Spam</li>
    </ul>`,
  }),
};
/** The row is a link, and the button at its end does something else. */
export const WithAction: Story = {
  render: () => ({
    props: { people: PEOPLE },
    moduleMetadata: { imports },
    template: `<ul nexaList variant="outline" divided style="max-width: 420px">
      @for (p of people; track p.name) {
        <li nexaListItem href="#person" [description]="p.role">
          <nexa-avatar nexaListStart [name]="p.name" size="sm" />{{ p.name }}
          <button nexaButton nexaListAction size="sm" variant="secondary" [attr.aria-label]="'Call ' + p.name">Call</button>
        </li>
      }
    </ul>`,
  }),
};
export const Groups: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<ul nexaList style="max-width: 420px">
      <nexa-list-group label="Team">
        <li nexaListItem>Ada Lovelace</li>
        <li nexaListItem>Grace Hopper</li>
      </nexa-list-group>
      <nexa-list-group label="Guests (can be closed)" collapsible>
        <li nexaListItem>Alan Turing</li>
        <li nexaListItem>Margaret Hamilton</li>
      </nexa-list-group>
    </ul>`,
  }),
};
export const Markers: Story = {
  render: () => ({
    props: { markers: LIST_MARKERS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 24px; max-width: 420px">
      @for (m of markers; track m) {
        <ul nexaList [marker]="m" size="sm">
          <li nexaListItem>Marker: {{ m }}</li>
          <li nexaListItem description="With a second line.">Unlimited projects</li>
          <li nexaListItem>Help by email</li>
        </ul>
      }
      <ol nexaList size="sm">
        <li nexaListItem>Ordered</li>
        <li nexaListItem>Gets numbers</li>
      </ol>
    </div>`,
  }),
};
