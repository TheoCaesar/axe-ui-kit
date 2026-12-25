import { LAYOUT_ALIGNS, LAYOUT_DIRECTIONS, LAYOUT_GAPS, LAYOUT_JUSTIFIES } from "@nexa-ui/core";
import { Card, CardBody, Stack } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    direction: oneOf(LAYOUT_DIRECTIONS, "row"),
    gap: oneOf(LAYOUT_GAPS, "md"),
    align: oneOf(LAYOUT_ALIGNS, undefined, "alignItems"),
    justify: oneOf(LAYOUT_JUSTIFIES),
    wrap: bool(false, "wrapItems"),
    grow: bool(),
    divided: bool(),
  },
  always: ["direction", "gap"],
  render: (props) => (
    <Stack {...props}>
      <Card size="sm">
        <CardBody>One</CardBody>
      </Card>
      <Card size="sm">
        <CardBody>Two</CardBody>
      </Card>
      <Card size="sm">
        <CardBody>Three</CardBody>
      </Card>
    </Stack>
  ),
  react: (a) => `<Stack${a}>
  <Card size="sm"><CardBody>One</CardBody></Card>
  <Card size="sm"><CardBody>Two</CardBody></Card>
  <Card size="sm"><CardBody>Three</CardBody></Card>
</Stack>`,
  angular: (a) => `<div nexaStack${a}>
  <div nexaCard size="sm"><div nexaCardBody>One</div></div>
  <div nexaCard size="sm"><div nexaCardBody>Two</div></div>
  <div nexaCard size="sm"><div nexaCardBody>Three</div></div>
</div>`,
} satisfies PlaygroundSpec;
