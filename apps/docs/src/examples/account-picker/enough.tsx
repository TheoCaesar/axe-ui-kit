import { AccountPicker } from "@nexa-ui/react";
import { ACCOUNTS } from "../finance-data";

export default function Enough() {
  return <AccountPicker label="From" locale="en" accounts={ACCOUNTS} amount={1000} />;
}
