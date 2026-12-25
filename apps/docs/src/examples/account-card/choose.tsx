import { AccountCard } from "@nexa-ui/react";
import { useState } from "react";
import { ACCOUNTS } from "../finance-data";

export default function Choose() {
  const [id, setId] = useState("daily");
  return (
    <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))" }}>
      {ACCOUNTS.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          locale="en"
          selected={account.id === id}
          onSelect={() => setId(account.id)}
        />
      ))}
    </div>
  );
}
