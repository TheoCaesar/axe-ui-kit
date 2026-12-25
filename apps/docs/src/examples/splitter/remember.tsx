import { Splitter, SplitterPanel } from "@nexa-ui/react";

export default function SplitterRememberDemo() {
  return (
    <div style={{ height: 200 }}>
      <Splitter bordered storageKey="docs-splitter" stackBelow="md">
        <SplitterPanel label="Left" min={20} style={{ padding: 16 }}>
          Move the line, and load this page again.
        </SplitterPanel>
        <SplitterPanel min={20} style={{ padding: 16 }}>
          Right
        </SplitterPanel>
      </Splitter>
    </div>
  );
}
