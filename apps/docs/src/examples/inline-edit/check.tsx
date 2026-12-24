import { InlineEdit } from "@nexa-ui/react";
import { useState } from "react";

const check = (value: string) => (value.trim() ? null : "Give the board a name");

export default function Check() {
  const [name, setName] = useState("Kitchen plans");
  return (
    <InlineEdit label="Name of the board" value={name} onValueChange={setName} validate={check} size="lg" />
  );
}
