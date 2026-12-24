import { SCROLL_AREA_HINTS } from "@nexa-ui/core";
import { ScrollArea } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    hint: oneOf(SCROLL_AREA_HINTS, "shadow"),
    maxHeight: number(180, 100, 260, 20),
    bordered: bool(),
    hideScrollbar: bool(),
  },
  always: ["maxHeight"],
  render: (props) => (
    <ScrollArea label="House rules" style={{ width: "20rem" }} {...props}>
      <div className="demo-stack" style={{ padding: "1rem" }}>
        {[1, 2, 3, 4, 5, 6].map((rule) => (
          <span key={rule}>{rule}. Be kind, and leave the kitchen as you found it.</span>
        ))}
      </div>
    </ScrollArea>
  ),
  react: (a) => `<ScrollArea label="House rules"${a}>…</ScrollArea>`,
  angular: (a) => `<nexa-scroll-area label="House rules"${a}>…</nexa-scroll-area>`,
} satisfies PlaygroundSpec;
