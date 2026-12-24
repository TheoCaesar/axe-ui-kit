import { OfflineBanner } from "@nexa-ui/react";
import { bool, number } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: { online: bool(false, null), restoredTime: number(3000, 1000, 10000, 1000) },
  render: (props) => <OfflineBanner placement="static" {...props} />,
  react: (a) => `<OfflineBanner${a} />`,
  angular: (a) => `<nexa-offline-banner${a} />`,
} satisfies PlaygroundSpec;
