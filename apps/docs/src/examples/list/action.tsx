import { Avatar, Button, List, ListItem } from "@nexa-ui/react";

const people = [
  { name: "Ada Lovelace", role: "Mathematician" },
  { name: "Grace Hopper", role: "Rear admiral" },
  { name: "Alan Turing", role: "Computer scientist" },
];

export default function Action() {
  return (
    <List variant="outline" divided>
      {people.map(({ name, role }) => (
        <ListItem
          key={name}
          href="#person"
          start={<Avatar name={name} />}
          description={role}
          action={
            <Button size="sm" variant="secondary" aria-label={`Call ${name}`}>
              Call
            </Button>
          }
        >
          {name}
        </ListItem>
      ))}
    </List>
  );
}
