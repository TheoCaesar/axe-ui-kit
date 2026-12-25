import { Button, Toolbar, ToolbarSeparator } from "@nexa-ui/react";

export default function ToolbarVerticalDemo() {
  return (
    <Toolbar aria-label="Drawing" orientation="vertical" variant="elevated" fit>
      <Button>Select</Button>
      <Button>Draw</Button>
      <ToolbarSeparator />
      <Button>Text</Button>
    </Toolbar>
  );
}
