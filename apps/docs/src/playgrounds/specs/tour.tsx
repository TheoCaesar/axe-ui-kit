import { Button, Tour } from "@nexa-ui/react";
import { useState } from "react";
import { oneOf, text, type Values } from "../controls";
import type { PlaygroundSpec } from "../playground";

const sides = ["top", "right", "bottom", "left"] as const;

function Demo({ title, content, placement }: Values) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button id="tour-playground" onClick={() => setOpen(true)}>
        Start
      </Button>
      <Tour
        open={open}
        onOpenChange={setOpen}
        steps={[
          { target: "#tour-playground", title, content, placement: placement as (typeof sides)[number] },
          { title: "That was it", content: "Have fun!" },
        ]}
      />
    </>
  );
}

export default {
  controls: {
    title: text("Start here", null),
    content: text("Everything begins with this button.", null),
    placement: oneOf(sides, "bottom", null),
  },
  render: (props) => <Demo {...props} />,
  react: (_, { title, content, placement }) => `<Tour
  open={open}
  onOpenChange={setOpen}
  steps={[
    { target: "#start", title: "${title}", content: "${content}", placement: "${placement}" },
    { title: "That was it", content: "Have fun!" },
  ]}
/>`,
  angular: (_, { title, content, placement }) => `<nexa-tour [(open)]="open">
  <ng-template nexaTourStep target="#start" stepTitle="${title}" placement="${placement}">${content}</ng-template>
  <ng-template nexaTourStep stepTitle="That was it">Have fun!</ng-template>
</nexa-tour>`,
} satisfies PlaygroundSpec;
