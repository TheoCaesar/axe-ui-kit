import { LIST_MARKERS, LIST_SIZES, LIST_VARIANTS } from "@nexa-ui/core";
import { List, ListItem } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(LIST_VARIANTS, "plain"),
    size: oneOf(LIST_SIZES, "md"),
    marker: oneOf(LIST_MARKERS, "none"),
    divided: bool(),
  },
  render: (props) => (
    <List {...props}>
      <ListItem description="Mathematician" end="Online">
        Ada Lovelace
      </ListItem>
      <ListItem description="Rear admiral" end="Yesterday">
        Grace Hopper
      </ListItem>
      <ListItem description="Computer scientist" end="Monday">
        Alan Turing
      </ListItem>
    </List>
  ),
  react: (a) => `<List${a}>
  <ListItem description="Mathematician" end="Online">Ada Lovelace</ListItem>
  <ListItem description="Rear admiral" end="Yesterday">Grace Hopper</ListItem>
  <ListItem description="Computer scientist" end="Monday">Alan Turing</ListItem>
</List>`,
  angular: (a) => `<ul nexaList${a}>
  <li nexaListItem description="Mathematician">Ada Lovelace <span nexaListEnd>Online</span></li>
  <li nexaListItem description="Rear admiral">Grace Hopper <span nexaListEnd>Yesterday</span></li>
  <li nexaListItem description="Computer scientist">Alan Turing <span nexaListEnd>Monday</span></li>
</ul>`,
} satisfies PlaygroundSpec;
