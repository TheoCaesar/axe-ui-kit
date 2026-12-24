import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import {
  STORE_BUTTON_SIZES,
  STORE_BUTTON_STORES,
  STORE_BUTTON_VARIANTS,
  type StoreButtonSize,
  type StoreButtonStore,
  type StoreButtonVariant,
} from "@nexa-ui/core";
import { NexaStoreButton } from "./store-button";

type Args = {
  store: StoreButtonStore;
  variant: StoreButtonVariant;
  size: StoreButtonSize;
  overline: string | undefined;
};
const moduleMetadata = { imports: [NexaStoreButton] };

const meta: Meta<Args> = {
  title: "Components/Store button",
  args: { store: "app-store", variant: "filled", size: "md", overline: undefined },
  argTypes: {
    store: { control: "select", options: STORE_BUTTON_STORES },
    variant: { control: "inline-radio", options: STORE_BUTTON_VARIANTS },
    size: { control: "inline-radio", options: STORE_BUTTON_SIZES },
    overline: { control: "text" },
  },
  render: (args) => ({
    props: args,
    moduleMetadata,
    template: `<a nexaStoreButton href="#store" target="_self" [store]="store" [variant]="variant" [size]="size" [overline]="overline"></a>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Default: Story = {};
export const AllStores: Story = {
  render: (args) => ({
    props: { ...args, stores: STORE_BUTTON_STORES, variants: STORE_BUTTON_VARIANTS },
    moduleMetadata,
    template: `<div style="display: grid; grid-template-columns: repeat(2, auto); gap: 12px">
      @for (s of stores; track s) { @for (v of variants; track v) {
        <a nexaStoreButton href="#store" target="_self" [store]="s" [variant]="v" [size]="size"></a>
      } }
    </div>`,
  }),
};
export const AnotherLanguage: Story = { args: { store: "google-play", overline: "Ontdek het op" } };
