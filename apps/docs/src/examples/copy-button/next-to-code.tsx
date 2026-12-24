import { CopyButton } from "@nexa-ui/react";

const command = "npm create vite@latest";

export default function NextToCode() {
  return (
    <div className="demo-row">
      <code>{command}</code>
      <CopyButton value={command} labels={{ copy: "Copy the command" }} iconOnly size="sm" />
    </div>
  );
}
