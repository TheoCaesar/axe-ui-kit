import {
  EMPTY_STATE_ALIGNS,
  EMPTY_STATE_KINDS,
  EMPTY_STATE_SIZES,
  EMPTY_STATE_VARIANTS,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaButton } from "../button/button";
import { NexaInput } from "../input/input";
import { NEXA_LIST } from "../list/list";
import { NEXA_EMPTY_STATE } from "./empty-state";

type Args = {
  emptyTitle: string;
  text: string;
  kind: (typeof EMPTY_STATE_KINDS)[number];
  variant: (typeof EMPTY_STATE_VARIANTS)[number];
  size: (typeof EMPTY_STATE_SIZES)[number];
  align: (typeof EMPTY_STATE_ALIGNS)[number];
  hideIcon: boolean;
};

const imports = [NEXA_EMPTY_STATE, NEXA_LIST, NexaButton, NexaInput];
const GRID = "display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))";

const meta: Meta<Args> = {
  title: "Components/EmptyState",
  args: {
    emptyTitle: "No projects yet",
    text: "Projects keep your files and people together.",
    kind: "empty",
    variant: "plain",
    size: "md",
    align: "center",
    hideIcon: false,
  },
  argTypes: {
    kind: { control: "select", options: EMPTY_STATE_KINDS },
    variant: { control: "select", options: EMPTY_STATE_VARIANTS },
    size: { control: "select", options: EMPTY_STATE_SIZES },
    align: { control: "select", options: EMPTY_STATE_ALIGNS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<nexa-empty-state [emptyTitle]="emptyTitle" [kind]="kind" [variant]="variant" [size]="size"
      [align]="align" [hideIcon]="hideIcon">
      {{ text }}
      <button nexaButton nexaEmptyStateAction>New project</button>
    </nexa-empty-state>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Kinds: Story = {
  render: () => ({
    props: { kinds: EMPTY_STATE_KINDS },
    moduleMetadata: { imports },
    template: `<div style="${GRID}">
      @for (k of kinds; track k) {
        <nexa-empty-state [kind]="k" [emptyTitle]="k" variant="outline">The icon belongs to the kind.</nexa-empty-state>
      }
    </div>`,
  }),
};
export const Variants: Story = {
  render: () => ({
    props: { variants: EMPTY_STATE_VARIANTS },
    moduleMetadata: { imports },
    template: `<div style="${GRID}">
      @for (v of variants; track v) {
        <nexa-empty-state [variant]="v" [emptyTitle]="v">Nothing here.</nexa-empty-state>
      }
    </div>`,
  }),
};
export const Sizes: Story = {
  render: () => ({
    props: { sizes: EMPTY_STATE_SIZES },
    moduleMetadata: { imports },
    template: `<div style="${GRID}">
      @for (s of sizes; track s) {
        <nexa-empty-state [size]="s" [emptyTitle]="s" variant="outline">
          Nothing here.
          <button nexaButton nexaEmptyStateAction size="sm">Add</button>
        </nexa-empty-state>
      }
    </div>`,
  }),
};
export const OwnIcon: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-empty-state emptyTitle="All done">
      <span nexaEmptyStateIcon style="font-size: 48px">🎈</span>
      Time for a break.
    </nexa-empty-state>`,
  }),
};
export const NoIcon: Story = { args: { hideIcon: true, align: "start" } };
export const SearchResults: Story = {
  render: () => {
    const fruit = ["Apple", "Banana", "Cherry"];
    return {
      props: {
        query: "kiwi",
        find: (query: string) => fruit.filter((name) => name.toLowerCase().includes(query.toLowerCase())),
      },
      moduleMetadata: { imports },
      template: `<div style="display: grid; gap: 16px; max-width: 360px">
        <nexa-input label="Fruit" [(value)]="query" />
        @if (find(query).length) {
          <ul nexaList>
            @for (name of find(query); track name) { <li nexaListItem>{{ name }}</li> }
          </ul>
        } @else {
          <nexa-empty-state kind="search" size="sm" emptyTitle="Nothing found" announce>
            There is no fruit called “{{ query }}”.
            <button nexaButton nexaEmptyStateAction size="sm" variant="secondary" (click)="query = ''">Show all</button>
          </nexa-empty-state>
        }
      </div>`,
    };
  },
};
