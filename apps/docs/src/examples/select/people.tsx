import { Avatar, Select } from "@nexa-ui/react";

const people = ["Ada Lovelace", "Grace Hopper", "Alan Turing"].map((name) => ({ value: name, label: name }));

const Person = ({ name }: { name: string }) => (
  <span className="demo-row">
    <Avatar name={name} size="xs" /> {name}
  </span>
);

export default function People() {
  return (
    <div className="demo-field">
      <Select
        label="Assignee"
        fullWidth
        options={people}
        defaultValue="Ada Lovelace"
        renderOption={(person) => <Person name={person.label} />}
        renderValue={([person]) => <Person name={person!.label} />}
      />
    </div>
  );
}
