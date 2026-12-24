import { List, ListItem, ShowMore } from "@nexa-ui/react";

const people = ["Ada", "Alan", "Grace", "Katherine", "Linus", "Margaret", "Radia", "Tim"];

export default function PeopleList() {
  return (
    <ShowMore initial={3} style={{ width: "18rem" }}>
      <List>
        {people.map((name) => (
          <ListItem key={name}>{name}</ListItem>
        ))}
      </List>
    </ShowMore>
  );
}
