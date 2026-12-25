import { Button, Row, Stack, Text } from "@nexa-ui/react";

export default function LayoutRowDemo() {
  return (
    <Row justify="between" stackBelow="sm">
      <Stack gap="none">
        <Text weight="semibold">Your plan ends in 3 days</Text>
        <Text size="sm" color="muted">
          Your work stays where it is.
        </Text>
      </Stack>
      <Button>Go on</Button>
    </Row>
  );
}
