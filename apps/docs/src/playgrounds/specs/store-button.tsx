import { STORE_BUTTON_SIZES, STORE_BUTTON_STORES, STORE_BUTTON_VARIANTS } from "@nexa-ui/core";
import { StoreButton } from "@nexa-ui/react";
import { oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    store: oneOf(STORE_BUTTON_STORES, "app-store"),
    variant: oneOf(STORE_BUTTON_VARIANTS, "filled"),
    size: oneOf(STORE_BUTTON_SIZES, "md"),
  },
  always: ["store"],
  render: (props) => <StoreButton href="#examples" target="_self" {...props} />,
  react: (a) => `<StoreButton href="https://…"${a} />`,
  angular: (a) => `<a nexaStoreButton href="https://…"${a}></a>`,
} satisfies PlaygroundSpec;
