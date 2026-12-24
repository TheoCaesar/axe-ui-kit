import { TruncatedText } from "@nexa-ui/react";
import { number } from "../controls";
import type { PlaygroundSpec } from "../playground";

const story =
  "The harbour was quiet that morning. The boats that had left before the sun were small dots, and the ones that stayed moved up and down as if they were breathing. Somebody had painted the door of the old store blue again. It had been green for years, and before that nobody knew.";

export default {
  controls: { lines: number(2, 1, 6) },
  always: ["lines"],
  render: (props) => (
    <TruncatedText style={{ width: "20rem" }} {...props}>
      {story}
    </TruncatedText>
  ),
  react: (a) => `<TruncatedText${a}>A long text…</TruncatedText>`,
  angular: (a) => `<nexa-truncated-text${a}>A long text…</nexa-truncated-text>`,
} satisfies PlaygroundSpec;
