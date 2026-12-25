import { CASCADE_EXPAND_ON, CASCADE_LAYOUTS, INPUT_SIZES } from "@nexa-ui/core";
import { CascadingSelect } from "@nexa-ui/react";
import { PLACES } from "../../examples/app-data";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    label: text("Place"),
    size: oneOf(INPUT_SIZES, "md"),
    layout: oneOf(CASCADE_LAYOUTS, "auto"),
    expandOn: oneOf(CASCADE_EXPAND_ON, "click"),
    searchable: bool(),
    clearable: bool(true),
    anyLevel: bool(),
    lastOnly: bool(),
    disabled: bool(),
  },
  always: ["label", "clearable"],
  render: (props) => <CascadingSelect options={PLACES} defaultValue={["nl", "nh", "ams"]} {...props} />,
  react: (a) => `<CascadingSelect options={places} value={path} onValueChange={setPath}${a} />`,
  angular: (a) => `<nexa-cascading-select [options]="places" [(value)]="path"${a} />`,
} satisfies PlaygroundSpec;
