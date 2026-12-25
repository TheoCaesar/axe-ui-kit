import { MaskedNumber } from "@nexa-ui/react";
import { IBAN } from "../finance-data";

export default function HideAfter() {
  return <MaskedNumber value={IBAN} hideAfter={5000} copyable />;
}
