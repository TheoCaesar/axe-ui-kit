import { ALERT_STATUSES, ALERT_VARIANTS } from "@nexa-ui/core";
import { Alert } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    title: text("Heads up", "alertTitle"),
    message: text("A new version is available.", null),
    status: oneOf(ALERT_STATUSES, "info"),
    variant: oneOf(ALERT_VARIANTS, "subtle"),
    closable: bool(),
    bordered: bool(),
  },
  always: ["title"],
  // A new key brings the alert back after it was closed.
  render: ({ message, ...props }) => (
    <Alert key={String(props.closable)} role="none" {...props}>
      {message}
    </Alert>
  ),
  react: (a, { message }) => `<Alert${a}>${message}</Alert>`,
  angular: (a, { message }) => `<nexa-alert${a}>${message}</nexa-alert>`,
} satisfies PlaygroundSpec;
