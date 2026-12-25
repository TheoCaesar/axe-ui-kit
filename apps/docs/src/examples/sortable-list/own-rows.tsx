import { Badge, SortableList } from "@nexa-ui/react";
import { STEPS } from "../app-data";

export default function SortableListOwnRowsDemo() {
  return (
    <SortableList
      aria-label="Most important first"
      defaultItems={STEPS}
      handle="none"
      renderItem={(item, index) => (
        <span style={{ display: "flex", justifyContent: "space-between" }}>
          {item.label}
          {index === 0 && <Badge color="success">First</Badge>}
        </span>
      )}
    />
  );
}
