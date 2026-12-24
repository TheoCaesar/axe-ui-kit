import { CookieNotice } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    placement: oneOf(["static", "bottom", "bottom-start", "bottom-end"], "static"),
    bordered: bool(),
  },
  render: (props) => <CookieNotice open storageKey={null} {...props} />,
  react: (a) => `<CookieNotice${a} />`,
  angular: (a) => `<nexa-cookie-notice${a} />`,
} satisfies PlaygroundSpec;
