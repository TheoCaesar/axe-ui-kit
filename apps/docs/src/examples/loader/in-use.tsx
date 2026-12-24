import { Button, Loader } from "@nexa-ui/react";

export default function InUse() {
  return (
    <div className="demo-row">
      <Button>
        Sending <Loader color="current" size="sm" label="" />
      </Button>
      <Loader color="neutral" label="Anna is typing" showLabel />
    </div>
  );
}
