import { Button, Toolbar } from "@nexa-ui/react";

const actions = ["Reply", "Forward", "Archive", "Move", "Print", "Delete"];

export default function ToolbarOverflowDemo() {
  return (
    <Toolbar aria-label="Message" overflow="more" style={{ maxWidth: 320 }}>
      {actions.map((action) => (
        <Button key={action}>{action}</Button>
      ))}
    </Toolbar>
  );
}
