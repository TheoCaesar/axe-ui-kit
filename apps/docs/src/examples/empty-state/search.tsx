import { Button, EmptyState, Input, List, ListItem } from "@nexa-ui/react";
import { useState } from "react";

const fruit = ["Apple", "Banana", "Cherry"];

export default function Search() {
  const [query, setQuery] = useState("kiwi");
  const found = fruit.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="demo-field">
      <Input label="Fruit" fullWidth value={query} onValueChange={setQuery} />
      {found.length > 0 ? (
        <List>
          {found.map((name) => (
            <ListItem key={name}>{name}</ListItem>
          ))}
        </List>
      ) : (
        <EmptyState
          kind="search"
          size="sm"
          title="Nothing found"
          announce
          action={
            <Button size="sm" variant="secondary" onClick={() => setQuery("")}>
              Show all
            </Button>
          }
        >
          There is no fruit called “{query}”.
        </EmptyState>
      )}
    </div>
  );
}
