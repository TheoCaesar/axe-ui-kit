import { AccountCard, Button, Sparkline } from "@nexa-ui/react";
import { ACCOUNTS } from "../finance-data";

export default function Chart() {
  return (
    <AccountCard
      account={ACCOUNTS[0]!}
      locale="en"
      variant="elevated"
      chart={<Sparkline data={[1900, 2100, 1800, 2050, 2480]} variant="area" />}
    >
      <Button size="sm">Transfer</Button>
      <Button size="sm" variant="secondary">
        Statement
      </Button>
    </AccountCard>
  );
}
