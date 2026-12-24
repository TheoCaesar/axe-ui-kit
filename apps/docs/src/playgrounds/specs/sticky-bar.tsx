import { STICKY_BAR_ALIGNS } from "@nexa-ui/core";
import { Button, StickyBar } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    align: oneOf(STICKY_BAR_ALIGNS, "between"),
    floating: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => (
    <div tabIndex={0} role="region" aria-label="A long page" style={{ height: "14rem", overflow: "auto" }}>
      {Array.from({ length: 10 }, (_, i) => (
        <p key={i}>Scroll down, and the bar stays.</p>
      ))}
      <StickyBar {...props}>
        <span>Not saved yet</span>
        <Button size="sm">Save</Button>
      </StickyBar>
    </div>
  ),
  react: (a) => `<StickyBar${a}>
  <span>Not saved yet</span>
  <Button size="sm">Save</Button>
</StickyBar>`,
  angular: (a) => `<nexa-sticky-bar${a}>
  <span>Not saved yet</span>
  <button nexaButton size="sm">Save</button>
</nexa-sticky-bar>`,
} satisfies PlaygroundSpec;
