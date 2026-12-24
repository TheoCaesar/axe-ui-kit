import { RELATIVE_TIME_STYLES } from "@nexa-ui/core";
import { RelativeTime } from "@nexa-ui/react";
import { number, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const start = Date.now();

export default {
  controls: {
    minutes: { ...number(5, 0, 3000, 5), ng: null },
    format: oneOf(RELATIVE_TIME_STYLES, "long"),
    locale: oneOf(["en", "nl", "fr", "de", "ar", "ja"], "en"),
  },
  render: ({ minutes, ...props }) => <RelativeTime now={start} value={start - minutes * 60_000} {...props} />,
  react: (a) => `<RelativeTime value={savedAt}${a} />`,
  angular: (a) => `<time [nexaRelativeTime]="savedAt"${a}></time>`,
} satisfies PlaygroundSpec;
