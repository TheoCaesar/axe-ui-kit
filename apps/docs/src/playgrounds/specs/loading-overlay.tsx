import { LOADING_OVERLAY_VEILS } from "@nexa-ui/core";
import { Button, Card, CardBody, Input, LoadingOverlay } from "@nexa-ui/react";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    loading: bool(true),
    label: text("Saving…"),
    veil: oneOf(LOADING_OVERLAY_VEILS, "light"),
    blur: bool(),
  },
  always: ["loading", "label"],
  render: (props) => (
    <LoadingOverlay {...props}>
      <Card>
        <CardBody className="demo-stack">
          <Input label="Name" defaultValue="Ada Lovelace" />
          <Button>Save</Button>
        </CardBody>
      </Card>
    </LoadingOverlay>
  ),
  react: (a) => `<LoadingOverlay${a.includes("loading=") ? a : a.replace(" loading", " loading={saving}")}>
  <Form />
</LoadingOverlay>`,
  angular: (a) => `<nexa-loading-overlay${a}>
  <app-form />
</nexa-loading-overlay>`,
} satisfies PlaygroundSpec;
