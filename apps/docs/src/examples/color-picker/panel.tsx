import { ColorPanel } from "@nexa-ui/react";
import { useState } from "react";

export default function PanelDemo() {
  const [color, setColor] = useState<string | null>("rgb(79 70 229 / 0.7)");

  return (
    <div className="demo-stack">
      <ColorPanel format="rgb" alpha value={color} onValueChange={setColor} />
      <code>{color}</code>
    </div>
  );
}
