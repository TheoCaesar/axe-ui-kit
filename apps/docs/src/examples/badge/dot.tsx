import { Avatar, BadgeAnchor } from "@nexa-ui/react";

export default function Dot() {
  return (
    <BadgeAnchor dot overlap="circular" color="success" placement="bottom-end" label="Online">
      <Avatar name="Ada Lovelace" size="lg" />
    </BadgeAnchor>
  );
}
