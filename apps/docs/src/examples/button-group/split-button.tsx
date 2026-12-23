import { Button, ButtonGroup, Menu, MenuContent, MenuItem, MenuTrigger } from "@nexa-ui/react";
import { useState } from "react";

export default function SplitButton() {
  const [last, setLast] = useState("Nothing saved yet");
  return (
    <div className="demo-stack">
      <ButtonGroup aria-label="Save">
        <Button onClick={() => setLast("Saved")}>Save</Button>
        <Menu>
          <MenuTrigger asChild>
            <Button iconOnly aria-label="More ways to save">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </Button>
          </MenuTrigger>
          <MenuContent placement="bottom-end">
            <MenuItem onClick={() => setLast("Saved as a copy")}>Save as a copy</MenuItem>
            <MenuItem onClick={() => setLast("Saved as a template")}>Save as a template</MenuItem>
          </MenuContent>
        </Menu>
      </ButtonGroup>
      <span>{last}</span>
    </div>
  );
}
