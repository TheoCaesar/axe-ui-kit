import { PAGE_HEADER_ALIGNS, PAGE_HEADER_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import { Button, PageHeader } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    title: text("Invoices", "pageTitle"),
    description: text("Everything you sent this year."),
    size: oneOf(PAGE_HEADER_SIZES, "md"),
    align: oneOf(PAGE_HEADER_ALIGNS, "start"),
    variant: oneOf(SURFACE_VARIANTS, "plain"),
    bordered: bool(),
    loading: bool(),
  },
  always: ["title", "description"],
  render: ({ title, ...props }) => (
    <PageHeader headingLevel={2} title={String(title)} {...props} actions={<Button>New invoice</Button>} />
  ),
  react: (a) => `<PageHeader${a} actions={<Button>New invoice</Button>} />`,
  angular: (a) => `<nexa-page-header${a}>
  <button nexaButton nexaPageHeaderAction>New invoice</button>
</nexa-page-header>`,
} satisfies PlaygroundSpec;
