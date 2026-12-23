import {
  BREADCRUMB_OVERFLOWS,
  BREADCRUMB_SEPARATORS,
  BREADCRUMB_SIZES,
  BREADCRUMB_UNDERLINES,
} from "@nexa-ui/core";
import { Breadcrumb } from "@nexa-ui/react";
import { number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const items = [
  { label: "Home", href: "#home" },
  { label: "Shop", href: "#shop" },
  { label: "Clothing", href: "#clothing" },
  { label: "Shoes", href: "#shoes" },
  { label: "Runner 3" },
];

export default {
  wide: true,
  controls: {
    separator: oneOf(BREADCRUMB_SEPARATORS, "chevron"),
    maxItems: number(0, 0, 5),
    size: oneOf(BREADCRUMB_SIZES, "md"),
    underline: oneOf(BREADCRUMB_UNDERLINES, "hover"),
    overflow: oneOf(BREADCRUMB_OVERFLOWS, "wrap"),
  },
  render: (props) => <Breadcrumb items={items} {...props} />,
  react: (a) => `<Breadcrumb items={items}${a} />`,
  angular: (a) => `<nexa-breadcrumb [items]="items"${a} />`,
} satisfies PlaygroundSpec;
