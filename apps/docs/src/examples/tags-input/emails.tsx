import { TagsInput } from "@nexa-ui/react";

const isEmail = (tag: string) => /^\S+@\S+\.\S+$/.test(tag) || `${tag} is not an email address`;

export default function Emails() {
  return (
    <TagsInput
      label="Invite people"
      helperText="Paste a whole list if you like."
      placeholder="name@example.com"
      defaultValue={["zoe@example.com"]}
      delimiters={[",", ";", " "]}
      transform={(tag) => tag.toLowerCase()}
      validate={isEmail}
      addOnBlur
      fullWidth
    />
  );
}
