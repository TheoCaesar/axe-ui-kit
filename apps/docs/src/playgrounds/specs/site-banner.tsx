import { SITE_BANNER_ALIGNS, SITE_BANNER_COLORS, SITE_BANNER_VARIANTS } from "@nexa-ui/core";
import { SiteBanner } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    message: text("We have a new office in Ghent.", null),
    color: oneOf(SITE_BANNER_COLORS, "primary"),
    variant: oneOf(SITE_BANNER_VARIANTS, "solid"),
    align: oneOf(SITE_BANNER_ALIGNS, "center"),
    closable: bool(),
    bordered: bool(),
  },
  // A new key brings the banner back after it was closed.
  render: ({ message, ...props }) => (
    <SiteBanner key={String(props.closable)} {...props}>
      {message}
    </SiteBanner>
  ),
  react: (a, { message }) => `<SiteBanner${a}>${message}</SiteBanner>`,
  angular: (a, { message }) => `<nexa-site-banner${a}>${message}</nexa-site-banner>`,
} satisfies PlaygroundSpec;
