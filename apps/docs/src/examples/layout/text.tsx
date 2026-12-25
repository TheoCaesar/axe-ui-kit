import { Heading, Stack, Text } from "@nexa-ui/react";

export default function LayoutTextDemo() {
  return (
    <Stack>
      <Heading level={3} size="xl">
        A large heading of level 3
      </Heading>
      <Text lines={2}>
        This text is longer than there is room for, so it stops after two lines, with three dots at the end.
        Screen readers still read all of it, and so does the search of your browser.
      </Text>
      <Text size="sm" color="muted" tabular>
        1,204 readers
      </Text>
    </Stack>
  );
}
