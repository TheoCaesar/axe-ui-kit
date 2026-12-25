import { BankCard } from "@nexa-ui/react";
import { TEST_CARD } from "../finance-data";

export default function Reveal() {
  return <BankCard revealable design="gradient" bank="Nexa Bank" number={TEST_CARD} expiry="0528" />;
}
