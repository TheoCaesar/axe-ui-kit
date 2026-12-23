import { Avatar, AvatarGroup } from "@nexa-ui/react";

const names = [
  "Ada Lovelace",
  "Alan Turing",
  "Grace Hopper",
  "Linus Torvalds",
  "Margaret Hamilton",
  "Tim Berners-Lee",
];

export default function Group() {
  return (
    <AvatarGroup max={4} aria-label="Project members">
      {names.map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  );
}
