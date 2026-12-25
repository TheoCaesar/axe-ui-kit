import type { IdentityStatus } from "@nexa-ui/core";
import { IdentityCheck } from "@nexa-ui/react";
import { useState } from "react";
import { wait } from "../finance-data";

export default function Rejected() {
  const [status, setStatus] = useState<IdentityStatus>("rejected");
  return (
    <IdentityCheck
      status={status}
      reason="The photo is too dark. Take it again near a window."
      onRetry={() => setStatus("open")}
      onSubmit={async () => {
        await wait();
        setStatus("approved");
      }}
    />
  );
}
