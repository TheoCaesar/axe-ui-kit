import type { CommandItemInput } from "@nexa-ui/core";
import { CommandMenu } from "@nexa-ui/react";

const items: CommandItemInput[] = [
  { value: "copy", label: "Copy link", shortcut: "mod+shift+c", keywords: ["share", "url"] },
  { value: "rename", label: "Rename" },
  { value: "delete", label: "Delete", description: "Moves it to the bin" },
];

export default function InThePage() {
  return (
    <div style={{ width: 420, maxWidth: "100%" }}>
      <CommandMenu items={items} labels={{ placeholder: "What do you want to do?" }} />
    </div>
  );
}
