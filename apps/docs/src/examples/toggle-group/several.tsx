import { ToggleGroup, ToggleGroupItem } from "@nexa-ui/react";

export default function Several() {
  return (
    <ToggleGroup aria-label="Text style" selection="multiple" variant="ghost" defaultValue={["bold"]}>
      <ToggleGroupItem value="bold" aria-label="Bold">
        <b>B</b>
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <i>I</i>
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <u>U</u>
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
