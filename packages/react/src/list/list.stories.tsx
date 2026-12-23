import type { Meta, StoryObj } from "@storybook/react-vite";
import { LIST_MARKERS, LIST_SIZES, LIST_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { List, ListGroup, ListItem } from "./list";

const meta = {
  title: "Components/List",
  component: List,
  argTypes: {
    variant: { control: "select", options: LIST_VARIANTS },
    size: { control: "select", options: LIST_SIZES },
    marker: { control: "select", options: LIST_MARKERS },
  },
  args: { style: { maxWidth: 420 } },
  parameters: { layout: "padded" },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

const PEOPLE = [
  { name: "Ada Lovelace", role: "Mathematician" },
  { name: "Grace Hopper", role: "Rear admiral" },
  { name: "Alan Turing", role: "Computer scientist" },
];

export const Default: Story = {
  render: (args) => (
    <List {...args}>
      {PEOPLE.map(({ name, role }) => (
        <ListItem key={name} start={<Avatar name={name} />} description={role}>
          {name}
        </ListItem>
      ))}
    </List>
  ),
};
export const Matrix: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      {LIST_VARIANTS.map((variant) =>
        LIST_SIZES.map((size) => (
          <List key={variant + size} variant={variant} size={size} divided={variant === "outline"}>
            <ListItem end="Today">
              {variant} · {size}
            </ListItem>
            <ListItem end="Yesterday" onClick={() => {}} selected>
              Selected
            </ListItem>
            <ListItem end="Monday" onClick={() => {}}>
              Button
            </ListItem>
          </List>
        )),
      )}
    </div>
  ),
};

function MailDemo() {
  const [open, setOpen] = useState("Inbox");
  return (
    <List aria-label="Folders" style={{ maxWidth: 420 }}>
      {["Inbox", "Sent", "Archive"].map((name) => (
        <ListItem
          key={name}
          selected={open === name}
          onClick={() => setOpen(name)}
          end={name === "Inbox" && <Badge color="primary">4</Badge>}
        >
          {name}
        </ListItem>
      ))}
      <ListItem disabled onClick={() => {}}>
        Spam
      </ListItem>
    </List>
  );
}
export const Pressable: Story = { render: () => <MailDemo /> };

/** The row is a link, and the button at its end does something else. */
export const WithAction: Story = {
  render: () => (
    <List variant="outline" divided style={{ maxWidth: 420 }}>
      {PEOPLE.map(({ name, role }) => (
        <ListItem
          key={name}
          href="#person"
          start={<Avatar name={name} size="sm" />}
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
  ),
};
export const Groups: Story = {
  render: () => (
    <List style={{ maxWidth: 420 }}>
      <ListGroup label="Team">
        <ListItem>Ada Lovelace</ListItem>
        <ListItem>Grace Hopper</ListItem>
      </ListGroup>
      <ListGroup label="Guests (can be closed)" collapsible>
        <ListItem>Alan Turing</ListItem>
        <ListItem>Margaret Hamilton</ListItem>
      </ListGroup>
    </List>
  ),
};
export const Markers: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      {LIST_MARKERS.map((marker) => (
        <List key={marker} marker={marker} size="sm">
          <ListItem>Marker: {marker}</ListItem>
          <ListItem description="With a second line.">Unlimited projects</ListItem>
          <ListItem>Help by email</ListItem>
        </List>
      ))}
      <List ordered size="sm">
        <ListItem>Ordered</ListItem>
        <ListItem>Gets numbers</ListItem>
      </List>
    </div>
  ),
};
