import { Button, Tooltip } from "@nexa-ui/react";

export default function Toolbar() {
  return (
    <div className="demo-row">
      {["Bold", "Italic", "Underline"].map((name) => (
        <Tooltip key={name} content={name} relationship="label">
          <Button iconOnly variant="secondary">
            {name[0]}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
