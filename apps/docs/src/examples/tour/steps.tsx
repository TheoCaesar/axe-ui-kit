import { Button, Input, Tour } from "@nexa-ui/react";
import { useState } from "react";

export default function Steps() {
  const [open, setOpen] = useState(false);
  return (
    <div className="demo-field">
      <Button onClick={() => setOpen(true)}>Show me around</Button>
      <div id="tour-find">
        <Input label="Search" fullWidth />
      </div>
      <Button id="tour-add" variant="secondary">
        New project
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { title: "Welcome", content: "In three steps you know your way around." },
          { target: "#tour-find", title: "Search", content: "Find people, files and messages here." },
          { target: "#tour-add", title: "Start something", content: "Your first project is one press away." },
        ]}
      />
    </div>
  );
}
