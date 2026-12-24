import { STORE_BUTTON_SIZES, STORE_BUTTON_STORES, STORE_BUTTON_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StoreButton, type StoreButtonProps } from "./store-button";

const meta = {
  title: "Components/Store button",
  component: StoreButton,
  args: { store: "app-store", href: "#store", target: "_self", variant: "filled", size: "md" },
  argTypes: {
    store: { control: "select", options: STORE_BUTTON_STORES },
    variant: { control: "inline-radio", options: STORE_BUTTON_VARIANTS },
    size: { control: "inline-radio", options: STORE_BUTTON_SIZES },
  },
} satisfies Meta<StoreButtonProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AllStores: Story = {
  render: (args) => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", gap: 12 }}>
      {STORE_BUTTON_STORES.flatMap((store) =>
        STORE_BUTTON_VARIANTS.map((variant) => (
          <StoreButton key={store + variant} {...args} store={store} variant={variant} />
        )),
      )}
    </div>
  ),
};
export const AnotherLanguage: Story = { args: { store: "google-play", overline: "Ontdek het op" } };
