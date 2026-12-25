import { PinPad } from "@nexa-ui/react";
import { useState } from "react";
import { isRightCode, wait } from "../finance-data";

export default function Check() {
  const [state, setState] = useState<"open" | "checking" | "wrong" | "right">("open");
  const check = async (pin: string) => {
    setState("checking");
    await wait(500); // Ask your server here.
    setState(isRightCode(pin) ? "right" : "wrong");
  };
  return (
    <PinPad
      label={state === "right" ? "Welcome back" : undefined}
      loading={state === "checking"}
      error={state === "wrong" && "That PIN isn't right."}
      onValueChange={() => setState("open")}
      onComplete={(pin) => void check(pin)}
    />
  );
}
