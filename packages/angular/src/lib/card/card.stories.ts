import { CARD_ORIENTATIONS, CARD_SIZES, CARD_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { NexaAvatar } from "../avatar/avatar";
import { NexaButton } from "../button/button";
import { NEXA_CARD } from "./card";

type Args = {
  variant: (typeof CARD_VARIANTS)[number];
  size: (typeof CARD_SIZES)[number];
  orientation: (typeof CARD_ORIENTATIONS)[number];
  divided: boolean;
  selected: boolean;
};

const imports = [NEXA_CARD, NexaButton, NexaAvatar];
const GRID = "display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))";
/** A drawn picture, so the stories need no network. */
const PICTURE = `<div role="img" aria-label="Hills at sunset" style="width: 100%; height: 100%; min-height: 120px;
  background: radial-gradient(circle at 70% 35%, #ffd9a0 0 12%, transparent 13%), linear-gradient(160deg, #7c9cf5, #c77be0)"></div>`;

const meta: Meta<Args> = {
  title: "Components/Card",
  args: { variant: "outline", size: "md", orientation: "vertical", divided: false, selected: false },
  argTypes: {
    variant: { control: "select", options: CARD_VARIANTS },
    size: { control: "select", options: CARD_SIZES },
    orientation: { control: "select", options: CARD_ORIENTATIONS },
  },
  parameters: { layout: "padded" },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<nexa-card style="max-width: 360px" [variant]="variant" [size]="size" [orientation]="orientation"
      [divided]="divided" [selected]="selected">
      <nexa-card-header>
        <h3 nexaCardTitle>Weekend in Lisbon</h3>
        <p nexaCardDescription>3 nights, breakfast included</p>
      </nexa-card-header>
      <nexa-card-body>A small hotel in the old town, close to the tram and the river.</nexa-card-body>
      <nexa-card-footer>
        <button nexaButton size="sm">Book</button>
        <button nexaButton size="sm" variant="ghost">Details</button>
      </nexa-card-footer>
    </nexa-card>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const Matrix: Story = {
  render: () => ({
    props: { sizes: CARD_SIZES, variants: CARD_VARIANTS },
    moduleMetadata: { imports },
    template: `<div style="display: grid; gap: 24px">
      @for (s of sizes; track s) {
        <div style="${GRID}">
          @for (v of variants; track v) {
            <nexa-card [variant]="v" [size]="s">
              <nexa-card-header><h3 nexaCardTitle>{{ v }}</h3><p nexaCardDescription>{{ s }}</p></nexa-card-header>
              <nexa-card-body>Groups what belongs together.</nexa-card-body>
            </nexa-card>
          }
        </div>
      }
    </div>`,
  }),
};
export const WithMedia: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="${GRID}">
      <nexa-card>
        <nexa-card-media ratio="16 / 9">${PICTURE}</nexa-card-media>
        <nexa-card-header><h3 nexaCardTitle>On top</h3></nexa-card-header>
        <nexa-card-body>The picture keeps its shape.</nexa-card-body>
      </nexa-card>
      <nexa-card>
        <nexa-card-header><h3 nexaCardTitle>At the bottom</h3></nexa-card-header>
        <nexa-card-body>The same, after the text.</nexa-card-body>
        <nexa-card-media ratio="16 / 9">${PICTURE}</nexa-card-media>
      </nexa-card>
    </div>`,
  }),
};
/** The picture is next to the text, and goes on top on a small screen. */
export const Horizontal: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-card orientation="horizontal" style="max-width: 560px">
      <nexa-card-media>${PICTURE}</nexa-card-media>
      <nexa-card-header>
        <h3 nexaCardTitle>Weekend in Lisbon</h3>
        <p nexaCardDescription>3 nights</p>
      </nexa-card-header>
      <nexa-card-body>A small hotel in the old town, close to the tram and the river.</nexa-card-body>
      <nexa-card-footer align="end"><button nexaButton size="sm">Book</button></nexa-card-footer>
    </nexa-card>`,
  }),
};
export const HeaderAndDividers: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<nexa-card divided style="max-width: 420px">
      <nexa-card-header>
        <nexa-avatar nexaCardStart name="Ada Lovelace" />
        <h3 nexaCardTitle>Ada Lovelace</h3>
        <p nexaCardDescription>Mathematician</p>
        <button nexaButton nexaCardAction size="sm" variant="ghost">Follow</button>
      </nexa-card-header>
      <nexa-card-body>Wrote the first program, for a machine that was never finished.</nexa-card-body>
      <nexa-card-footer align="between">
        <span>12 followers</span>
        <button nexaButton size="sm" variant="secondary">Message</button>
      </nexa-card-footer>
    </nexa-card>`,
  }),
};
/** The whole card is a link, and the button in it still works by itself. */
export const Clickable: Story = {
  render: () => ({
    props: { variants: CARD_VARIANTS, saved: 0 },
    moduleMetadata: { imports },
    template: `<div style="${GRID}">
      @for (v of variants; track v) {
        <nexa-card [variant]="v">
          <nexa-card-header>
            <h3 nexaCardTitle><a nexaCardLink href="#lisbon">{{ v }}</a></h3>
            <button nexaButton nexaCardAction size="sm" variant="ghost" (click)="saved = saved + 1">Save</button>
          </nexa-card-header>
          <nexa-card-body>Click anywhere on this card. Saved {{ saved }} times.</nexa-card-body>
        </nexa-card>
      }
    </div>`,
  }),
};
export const Selectable: Story = {
  render: () => ({
    props: {
      plan: "Team",
      plans: [
        { name: "Free", price: "€0" },
        { name: "Team", price: "€12" },
        { name: "Company", price: "€40" },
      ],
    },
    moduleMetadata: { imports },
    template: `<div role="group" aria-label="Plan" style="${GRID}">
      @for (p of plans; track p.name) {
        <nexa-card [selected]="plan === p.name">
          <nexa-card-header>
            <h3 nexaCardTitle>
              <button nexaCardLink [attr.aria-pressed]="plan === p.name" (click)="plan = p.name">{{ p.name }}</button>
            </h3>
            <p nexaCardDescription>{{ p.price }} a month</p>
          </nexa-card-header>
        </nexa-card>
      }
    </div>`,
  }),
};
