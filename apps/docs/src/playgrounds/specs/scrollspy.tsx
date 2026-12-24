import { SCROLLSPY_ORIENTATIONS, SCROLLSPY_SIZES, SCROLLSPY_VARIANTS } from "@nexa-ui/core";
import { Scrollspy } from "@nexa-ui/react";
import { oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

const items = [
  { value: "examples", label: "Examples" },
  { value: "next-to-an-article", label: "Next to an article", level: 2 },
  { value: "keyboard", label: "Keyboard" },
  { value: "accessibility", label: "Accessibility" },
];

export default {
  controls: {
    title: text("On this page", "heading"),
    variant: oneOf(SCROLLSPY_VARIANTS, "line"),
    size: oneOf(SCROLLSPY_SIZES, "md"),
    orientation: oneOf(SCROLLSPY_ORIENTATIONS, "vertical"),
  },
  always: ["title"],
  render: (props) => <Scrollspy items={items} offset={80} {...props} />,
  react: (a) => `<Scrollspy items={items}${a} />`,
  angular: (a) => `<nexa-scrollspy [items]="items"${a} />`,
} satisfies PlaygroundSpec;
