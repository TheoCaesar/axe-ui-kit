import { BANK_CARD_STYLES } from "@nexa-ui/core";
import { BankCard } from "@nexa-ui/react";

export default function TwoColors() {
  return (
    <div className="demo-row">
      {BANK_CARD_STYLES.map((design) => (
        <BankCard
          key={design}
          size="sm"
          design={design}
          color="#0f3d3e"
          secondaryColor="#f4b942"
          bank={design}
          kind="Debit"
          holder="Ada Lovelace"
          number="4242"
          network="visa"
          expiry="0528"
        />
      ))}
    </div>
  );
}
