import { Highlight, Input, Stack, Text } from "@nexa-ui/react";
import { useState } from "react";

export default function LayoutHighlightDemo() {
  const [query, setQuery] = useState("cafe");
  return (
    <Stack>
      <Input label="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <Text>
        <Highlight query={query}>Café Central, the oldest cafe of the city</Highlight>
      </Text>
    </Stack>
  );
}
