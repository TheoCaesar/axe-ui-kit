import {
  PAGINATION_ALIGNMENTS,
  PAGINATION_SHAPES,
  PAGINATION_SIZES,
  PAGINATION_VARIANTS,
} from "@nexa-ui/core";
import { Pagination } from "@nexa-ui/react";
import { bool, number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    count: number(12, 1, 40),
    siblings: number(1, 0, 3),
    variant: oneOf(PAGINATION_VARIANTS, "ghost"),
    size: oneOf(PAGINATION_SIZES, "md"),
    shape: oneOf(PAGINATION_SHAPES, "rounded"),
    align: oneOf(PAGINATION_ALIGNMENTS, "start"),
    showFirstLast: bool(),
    showPrevNext: bool(true),
    compact: bool(),
    disabled: bool(),
  },
  always: ["count"],
  render: (props) => <Pagination defaultPage={6} {...props} />,
  react: (a) => `<Pagination defaultPage={6}${a} />`,
  angular: (a) => `<nexa-pagination [(page)]="page"${a} />`,
} satisfies PlaygroundSpec;
