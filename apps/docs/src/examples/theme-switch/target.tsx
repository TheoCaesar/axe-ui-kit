import { Button, ThemeSwitch } from "@nexa-ui/react";
import { useRef } from "react";

export default function Target() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="demo-themed">
      <ThemeSwitch target={box} storageKey={null} defaultMode="dark" showLabels />
      <Button>Only this box changes</Button>
    </div>
  );
}
