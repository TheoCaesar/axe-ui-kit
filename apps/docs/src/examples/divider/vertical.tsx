import { Divider } from "@nexa-ui/react";

export default function Vertical() {
  return (
    <div className="demo-row">
      <span>12 photos</span>
      <Divider orientation="vertical" />
      <span>3 videos</span>
      <Divider orientation="vertical" />
      <span>48 MB</span>
    </div>
  );
}
