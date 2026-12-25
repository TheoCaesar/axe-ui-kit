import { BANK_CARD_SIZES, BANK_CARD_STYLES, CARD_NETWORKS } from "@nexa-ui/core";
import { BankCard } from "@nexa-ui/react";
import { TEST_CARD } from "../../examples/finance-data";
import { bool, color, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    design: oneOf(BANK_CARD_STYLES, "brand"),
    size: oneOf(BANK_CARD_SIZES, "md"),
    color: color(),
    secondaryColor: color(),
    network: oneOf(CARD_NETWORKS),
    kind: text("Debit"),
    frozen: bool(),
    flippable: bool(true),
    revealable: bool(true),
    hideChip: bool(),
    hideContactless: bool(),
    bordered: bool(),
  },
  always: ["flippable", "revealable"],
  render: (props) => (
    <BankCard bank="Nexa Bank" holder="Ada Lovelace" number={TEST_CARD} expiry="0528" {...props} />
  ),
  react: (a) => `<BankCard bank="Nexa Bank" holder="Ada Lovelace" number={number} expiry="05/28"${a} />`,
  angular: (a) =>
    `<nexa-bank-card bank="Nexa Bank" holder="Ada Lovelace" [number]="number" expiry="05/28"${a} />`,
} satisfies PlaygroundSpec;
