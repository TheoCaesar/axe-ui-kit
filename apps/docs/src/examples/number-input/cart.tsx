import { NumberInput } from "@nexa-ui/react";
import { useState } from "react";

export default function Cart() {
  const [amount, setAmount] = useState<number | null>(2);

  return (
    <NumberInput
      label="Notebooks"
      buttons="sides"
      min={1}
      max={10}
      value={amount}
      onValueChange={setAmount}
      helperText={`Total: €${((amount ?? 0) * 4.5).toFixed(2)}`}
    />
  );
}
