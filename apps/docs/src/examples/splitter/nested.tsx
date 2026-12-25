import { Splitter, SplitterPanel } from "@nexa-ui/react";

const inside = { padding: 16 };
export default function SplitterNestedDemo() {
  return (
    <div style={{ height: 280 }}>
      <Splitter bordered>
        <SplitterPanel label="Files" defaultSize={25} style={inside}>
          Files
        </SplitterPanel>
        <SplitterPanel>
          <Splitter orientation="vertical">
            <SplitterPanel label="Code" defaultSize={65} style={inside}>
              Code
            </SplitterPanel>
            <SplitterPanel style={inside}>Terminal</SplitterPanel>
          </Splitter>
        </SplitterPanel>
      </Splitter>
    </div>
  );
}
