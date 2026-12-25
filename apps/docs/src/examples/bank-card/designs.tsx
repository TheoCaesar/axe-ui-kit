import { BANK_CARD_STYLES } from "@nexa-ui/core";
import { BankCard } from "@nexa-ui/react";
import { TEST_CARD } from "../finance-data";

export default function Designs() {
  return (
    <div className="demo-row">
      {BANK_CARD_STYLES.map((design) => (
        <BankCard
          key={design}
          size="sm"
          design={design}
          bank={design}
          holder="Ada Lovelace"
          number={TEST_CARD}
          expiry="0528"
        />
      ))}
      <BankCard
        size="sm"
        design="waves"
        color="#0f766e"
        bank="your colour"
        holder="Ada Lovelace"
        number={TEST_CARD}
        expiry="0528"
      />
    </div>
  );
}
