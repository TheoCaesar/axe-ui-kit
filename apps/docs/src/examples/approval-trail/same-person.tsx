import { ApprovalTrail } from "@nexa-ui/react";
import { TRAIL } from "../finance-data";

export default function SamePerson() {
  return (
    <ApprovalTrail
      locale="en"
      entries={[TRAIL[0]!, { id: "2", action: "approved", person: "Ada Lovelace", date: "2026-12-22T09:31" }]}
      samePersonText={(name) => `${name} made this payment and approved it too.`}
    />
  );
}
