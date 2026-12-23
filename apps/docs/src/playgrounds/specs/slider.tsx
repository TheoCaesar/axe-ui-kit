import { SLIDER_BUBBLES, SLIDER_COLORS, SLIDER_SIZES, SLIDER_TRACKS } from "@nexa-ui/core";
import { Slider } from "@nexa-ui/react";
import { bool, number, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Volume"),
    step: number(10, 1, 25),
    color: oneOf(SLIDER_COLORS, "primary"),
    size: oneOf(SLIDER_SIZES, "md"),
    track: oneOf(SLIDER_TRACKS, "normal"),
    bubble: oneOf(SLIDER_BUBBLES, "auto"),
    marks: bool(),
    showValue: bool(true),
    disabled: bool(),
  },
  always: ["label", "step", "showValue"],
  render: (props) => (
    <div className="demo-field">
      <Slider defaultValue={40} {...props} />
    </div>
  ),
  react: (a) => `<Slider defaultValue={40}${a} />`,
  angular: (a) => `<nexa-slider [(value)]="volume"${a} />`,
} satisfies PlaygroundSpec;
