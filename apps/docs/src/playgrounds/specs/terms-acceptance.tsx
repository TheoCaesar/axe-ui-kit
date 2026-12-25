import { FINANCE_VARIANTS } from "@nexa-ui/core";
import { TermsAcceptance } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(FINANCE_VARIANTS, "filled"),
    bordered: bool(),
    version: text("Version 4, 1 December 2026"),
    skipReading: bool(),
    hideCheckbox: bool(),
    loading: bool(),
  },
  always: ["version"],
  wide: true,
  render: (props) => (
    <TermsAcceptance onAccept={() => {}} {...props}>
      {["Your account", "Costs", "Your data", "Changes", "Ending it"].map((title) => (
        <p key={title}>
          <strong>{title}.</strong> This is an example, not a real agreement. It is only here so that there is
          something to scroll through. Your own text goes here, with headings, lists and links.
        </p>
      ))}
    </TermsAcceptance>
  ),
  react: (a) => `<TermsAcceptance onAccept={save}${a}>
  …
</TermsAcceptance>`,
  angular: (a) => `<nexa-terms-acceptance (accepted)="save()"${a}>
  …
</nexa-terms-acceptance>`,
} satisfies PlaygroundSpec;
