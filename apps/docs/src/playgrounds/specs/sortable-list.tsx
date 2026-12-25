import { SORTABLE_HANDLES, SORTABLE_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import { SortableList } from "@nexa-ui/react";
import { STEPS } from "../../examples/app-data";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    size: oneOf(SORTABLE_SIZES, "md"),
    handle: oneOf(SORTABLE_HANDLES, "start"),
    variant: oneOf(SURFACE_VARIANTS, "filled"),
    bordered: bool(),
    numbered: bool(),
    moveButtons: bool(),
    removable: bool(),
    disabled: bool(),
  },
  render: (props) => <SortableList aria-label="Steps" defaultItems={STEPS} {...props} />,
  react: (a) => `<SortableList aria-label="Steps" items={steps} onItemsChange={setSteps}${a} />`,
  angular: (a) => `<nexa-sortable-list ariaLabel="Steps" [(items)]="steps"${a} />`,
} satisfies PlaygroundSpec;
