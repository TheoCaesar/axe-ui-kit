import { Button, Tooltip } from "@nexa-ui/react";

export default function Disabled() {
  return (
    <Tooltip content="You need edit rights to publish">
      <span tabIndex={0} style={{ display: "inline-block" }}>
        <Button disabled>Publish</Button>
      </span>
    </Tooltip>
  );
}
