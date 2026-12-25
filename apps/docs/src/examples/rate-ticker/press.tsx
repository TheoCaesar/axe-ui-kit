import { RateTicker } from "@nexa-ui/react";
import { useState } from "react";
import { TICKER } from "../finance-data";

export default function Press() {
  const [chosen, setChosen] = useState("");
  return (
    <>
      <RateTicker layout="grid" locale="en" items={TICKER} onSelect={(item) => setChosen(item.label)} />
      <p>{chosen ? `You chose ${chosen}.` : "Press a rate."}</p>
    </>
  );
}
