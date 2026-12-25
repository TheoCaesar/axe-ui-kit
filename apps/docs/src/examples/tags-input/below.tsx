import { TagsInput } from "@nexa-ui/react";

export default function TagsInputBelowDemo() {
  return (
    <TagsInput
      label="Guests"
      tagsPosition="below"
      placeholder="Type a name"
      defaultValue={["Ada Lovelace", "Alan Turing", "Grace Hopper"]}
    />
  );
}
