import { DESCRIPTION_LIST_LAYOUTS, DESCRIPTION_LIST_SIZES } from "@nexa-ui/core";
import { DescriptionItem, DescriptionList } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    layout: oneOf(DESCRIPTION_LIST_LAYOUTS, "between"),
    size: oneOf(DESCRIPTION_LIST_SIZES, "md"),
    divided: bool(true),
    striped: bool(),
    variant: oneOf(["none", "filled", "elevated", "plain"], "none"),
    bordered: bool(),
  },
  always: ["divided"],
  wide: true,
  render: (props) => (
    <DescriptionList {...props}>
      <DescriptionItem label="To" hint="Analytical Bank">
        Ada Lovelace
      </DescriptionItem>
      <DescriptionItem label="Amount">€250.00</DescriptionItem>
      <DescriptionItem label="Reference">Invoice 118</DescriptionItem>
    </DescriptionList>
  ),
  react: (a) => `<DescriptionList${a}>
  <DescriptionItem label="To" hint="Analytical Bank">Ada Lovelace</DescriptionItem>
  <DescriptionItem label="Amount">€250.00</DescriptionItem>
  <DescriptionItem label="Reference">Invoice 118</DescriptionItem>
</DescriptionList>`,
  angular: (a) => `<dl nexaDescriptionList${a}>
  <div nexaDescriptionItem label="To" hint="Analytical Bank">Ada Lovelace</div>
  <div nexaDescriptionItem label="Amount">€250.00</div>
  <div nexaDescriptionItem label="Reference">Invoice 118</div>
</dl>`,
} satisfies PlaygroundSpec;
