import { Tabs, TabsList, TabsPanel, TabsTrigger } from "@nexa-ui/react";

export default function Square() {
  return (
    <Tabs defaultValue="day" variant="square" radius={6}>
      <TabsList aria-label="Report">
        <TabsTrigger value="day">Day</TabsTrigger>
        <TabsTrigger value="week">Week</TabsTrigger>
        <TabsTrigger value="month">Month</TabsTrigger>
      </TabsList>
      <TabsPanel value="day">Today so far.</TabsPanel>
      <TabsPanel value="week">The last seven days.</TabsPanel>
      <TabsPanel value="month">The whole month.</TabsPanel>
    </Tabs>
  );
}
