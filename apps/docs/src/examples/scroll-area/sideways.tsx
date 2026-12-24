import { Chip, ScrollArea } from "@nexa-ui/react";

const topics = ["News", "Sport", "Weather", "Music", "Films", "Books", "Food", "Travel", "Science"];

export default function Sideways() {
  return (
    <ScrollArea orientation="horizontal" hint="fade" label="Topics" style={{ maxWidth: "20rem" }}>
      <div style={{ display: "flex", gap: "0.5rem", width: "max-content", paddingBlock: "0.5rem" }}>
        {topics.map((topic) => (
          <Chip key={topic}>{topic}</Chip>
        ))}
      </div>
    </ScrollArea>
  );
}
