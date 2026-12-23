import { List, ListItem } from "@nexa-ui/react";

export default function Markers() {
  return (
    <div className="demo-field">
      <List marker="check" size="sm">
        <ListItem>Unlimited projects</ListItem>
        <ListItem>Help by email</ListItem>
      </List>
      <List ordered size="sm">
        <ListItem>Install the packages</ListItem>
        <ListItem>Add the styles</ListItem>
        <ListItem>Use a component</ListItem>
      </List>
    </div>
  );
}
