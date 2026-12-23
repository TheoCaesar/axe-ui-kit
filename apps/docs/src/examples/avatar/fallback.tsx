import { Avatar } from "@nexa-ui/react";

export default function Fallback() {
  return (
    <div className="demo-row">
      <Avatar name="Grace Hopper" src="data:image/png;base64,broken" size="lg" />
      <Avatar size="lg" />
      <Avatar name="Alan Turing" size="lg" status="online" />
    </div>
  );
}
