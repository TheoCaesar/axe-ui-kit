import { CardFields } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { showName: bool(), showErrors: bool(), size: oneOf(["sm", "md", "lg"], "md"), disabled: bool() },
  render: (props) => (
    <div style={{ width: "min(340px, 80vw)" }}>
      <CardFields {...props} />
    </div>
  ),
  react: (a) => `<CardFields${a} />`,
  angular: (a) => `<nexa-card-fields${a} />`,
} satisfies PlaygroundSpec;
