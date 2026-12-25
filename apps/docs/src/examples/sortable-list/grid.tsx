import { SortableList } from "@nexa-ui/react";
import { STEPS } from "../app-data";

export default function SortableListGridDemo() {
  return (
    <SortableList aria-label="Widgets" defaultItems={STEPS} layout="grid" columns={3} variant="elevated" />
  );
}
