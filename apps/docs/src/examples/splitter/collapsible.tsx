import { Splitter, SplitterPanel } from "@nexa-ui/react";

export default function SplitterCollapsibleDemo() {
  return (
    <div style={{ height: 240 }}>
      <Splitter bordered handle="grip">
        <SplitterPanel label="Menu" defaultSize={30} min="160px" collapsible style={{ padding: 16 }}>
          Never narrower than 160 pixels
        </SplitterPanel>
        <SplitterPanel min={30} style={{ padding: 16 }}>
          Page
        </SplitterPanel>
      </Splitter>
    </div>
  );
}
