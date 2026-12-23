import type { CommandItemInput } from "@nexa-ui/core";
import { CommandPalette, ShortcutKeys } from "@nexa-ui/react";
import { useState } from "react";

const items: CommandItemInput[] = [
  { value: "copy", label: "Copy link", shortcut: "mod+shift+c", keywords: ["share", "url"] },
  { value: "rename", label: "Rename" },
  { value: "delete", label: "Delete", description: "Moves it to the bin" },
];

export default function Hotkey() {
  const [last, setLast] = useState("");
  return (
    <div className="demo-row">
      <span>
        Press <ShortcutKeys keys="mod+j" />
      </span>
      {last && <span>You chose “{last}”.</span>}
      <CommandPalette items={items} hotkey="mod+j" onSelect={(item) => setLast(item.label)} />
    </div>
  );
}
