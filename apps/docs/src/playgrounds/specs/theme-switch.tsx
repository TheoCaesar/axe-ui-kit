import { THEME_SWITCH_SIZES, THEME_SWITCH_VARIANTS } from "@nexa-ui/core";
import { Badge, Button, ThemeSwitch } from "@nexa-ui/react";
import { useRef } from "react";
import { bool, oneOf, type Values } from "../controls";
import type { PlaygroundSpec } from "../playground";

/** Changes only its own box, so the theme of the website stays. */
function Demo(props: Values) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="demo-themed">
      <ThemeSwitch target={box} storageKey={null} defaultMode="light" {...props} />
      <div className="demo-row">
        <Button>Button</Button> <Badge>Badge</Badge>
      </div>
    </div>
  );
}

export default {
  controls: {
    variant: oneOf(THEME_SWITCH_VARIANTS, "segmented"),
    size: oneOf(THEME_SWITCH_SIZES, "md"),
    showLabels: bool(),
    includeSystem: bool(true),
    bordered: bool(),
  },
  render: (props) => <Demo {...props} />,
  react: (a) => `<ThemeSwitch${a} />`,
  angular: (a) => `<nexa-theme-switch${a} />`,
} satisfies PlaygroundSpec;
