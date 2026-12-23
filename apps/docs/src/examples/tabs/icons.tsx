import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@nexa-ui/react";
import { useState } from "react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d={d} />
  </svg>
);

export default function Icons() {
  const [folder, setFolder] = useState("inbox");
  return (
    <Tabs value={folder} onValueChange={setFolder} variant="pills">
      <TabsList aria-label="Mail">
        <TabsTrigger value="inbox" badge={12} icon={icon("M22 12h-6l-2 3h-4l-2-3H2M5.5 5h13L22 12v7H2v-7z")}>
          Inbox
        </TabsTrigger>
        <TabsTrigger value="sent" icon={icon("M22 2 11 13M22 2l-7 20-4-9-9-4z")}>
          Sent
        </TabsTrigger>
      </TabsList>
      <TabsPanel value="inbox">Twelve new messages.</TabsPanel>
      <TabsPanel value="sent">Nothing sent today.</TabsPanel>
    </Tabs>
  );
}
