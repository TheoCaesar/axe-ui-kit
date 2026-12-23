import { Badge, List, ListGroup, ListItem } from "@nexa-ui/react";
import { useState } from "react";

export default function Folders() {
  const [folder, setFolder] = useState("Inbox");
  const row = (name: string, unread?: number) => (
    <ListItem
      key={name}
      selected={folder === name}
      onClick={() => setFolder(name)}
      end={unread && <Badge color="primary">{unread}</Badge>}
    >
      {name}
    </ListItem>
  );
  return (
    <List aria-label="Folders" className="demo-field">
      {row("Inbox", 4)}
      {row("Sent")}
      <ListGroup label="Projects" collapsible>
        {row("Website")}
        {row("App", 2)}
      </ListGroup>
    </List>
  );
}
