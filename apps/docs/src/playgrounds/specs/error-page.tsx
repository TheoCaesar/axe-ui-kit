import { ERROR_PAGE_CODES, ERROR_PAGE_SIZES } from "@nexa-ui/core";
import { ErrorPage, LinkButton } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    code: oneOf(ERROR_PAGE_CODES, "404"),
    size: oneOf(ERROR_PAGE_SIZES, "md"),
    title: text("", "errorTitle"),
    hideCode: bool(),
  },
  always: ["code"],
  render: ({ title, ...props }) => (
    <ErrorPage headingLevel={3} title={title || undefined} {...props}>
      <LinkButton href="#examples">Go to the home page</LinkButton>
    </ErrorPage>
  ),
  react: (a) => `<ErrorPage${a}>
  <LinkButton href="/">Go to the home page</LinkButton>
</ErrorPage>`,
  angular: (a) => `<nexa-error-page${a}>
  <a nexaButton href="/">Go to the home page</a>
</nexa-error-page>`,
} satisfies PlaygroundSpec;
