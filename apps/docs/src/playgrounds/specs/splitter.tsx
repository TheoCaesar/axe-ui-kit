import { SPLITTER_HANDLES, SPLITTER_ORIENTATIONS } from "@nexa-ui/core";
import { Splitter, SplitterPanel } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    orientation: oneOf(SPLITTER_ORIENTATIONS, "horizontal"),
    handle: oneOf(SPLITTER_HANDLES, "line"),
    bordered: bool(true),
    disabled: bool(),
  },
  always: ["bordered"],
  render: (props) => (
    <div style={{ height: 220 }}>
      <Splitter {...props}>
        <SplitterPanel label="Folders" defaultSize={30} min={15} style={{ padding: 16 }}>
          Folders
        </SplitterPanel>
        <SplitterPanel min={20} style={{ padding: 16 }}>
          Messages
        </SplitterPanel>
      </Splitter>
    </div>
  ),
  react: (a) => `<Splitter${a}>
  <SplitterPanel label="Folders" defaultSize={30} min={15}>Folders</SplitterPanel>
  <SplitterPanel min={20}>Messages</SplitterPanel>
</Splitter>`,
  angular: (a) => `<nexa-splitter${a}>
  <nexa-splitter-panel label="Folders" defaultSize="30" min="15">Folders</nexa-splitter-panel>
  <nexa-splitter-panel min="20">Messages</nexa-splitter-panel>
</nexa-splitter>`,
} satisfies PlaygroundSpec;
