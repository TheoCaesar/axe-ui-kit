import {
  EMPTY_STATE_ALIGNS,
  EMPTY_STATE_KINDS,
  EMPTY_STATE_SIZES,
  EMPTY_STATE_VARIANTS,
} from "@nexa-ui/core";
import { Button, EmptyState } from "@nexa-ui/react";
import { oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    title: text("No projects yet", "emptyTitle"),
    message: text("Projects keep your files and people together.", null),
    kind: oneOf(EMPTY_STATE_KINDS, "empty"),
    variant: oneOf(EMPTY_STATE_VARIANTS, "plain"),
    size: oneOf(EMPTY_STATE_SIZES, "md"),
    align: oneOf(EMPTY_STATE_ALIGNS, "center"),
  },
  always: ["title"],
  render: ({ message, ...props }) => (
    <EmptyState {...props} action={<Button size="sm">New project</Button>}>
      {message}
    </EmptyState>
  ),
  react: (a, { message }) => `<EmptyState${a} action={<Button size="sm">New project</Button>}>
  ${message}
</EmptyState>`,
  angular: (a, { message }) => `<nexa-empty-state${a}>
  ${message}
  <button nexaButton nexaEmptyStateAction size="sm">New project</button>
</nexa-empty-state>`,
} satisfies PlaygroundSpec;
