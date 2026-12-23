import { CodeInput } from "@nexa-ui/react";
import { useState } from "react";

export default function Verify() {
  const [result, setResult] = useState<"" | "right" | "wrong">("");

  return (
    <CodeInput
      label="Type 1234"
      length={4}
      onValueChange={() => setResult("")}
      onComplete={(code) => setResult(code === "1234" ? "right" : "wrong")}
      invalid={result === "wrong"}
      errorText="That is not the right code."
      helperText={result === "right" ? "Right!" : "It is checked as soon as it is complete."}
    />
  );
}
