import { Button, ButtonGroup, ButtonGroupText } from "@nexa-ui/react";
import { useState } from "react";

export default function WithText() {
  const [zoom, setZoom] = useState(100);
  return (
    <ButtonGroup aria-label="Zoom" variant="ghost" size="sm">
      <Button aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom(zoom - 25)}>
        −
      </Button>
      <ButtonGroupText aria-live="polite">{zoom}%</ButtonGroupText>
      <Button aria-label="Zoom in" disabled={zoom >= 200} onClick={() => setZoom(zoom + 25)}>
        +
      </Button>
    </ButtonGroup>
  );
}
