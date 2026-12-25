import {
  HEADING_SIZES,
  LAYOUT_ALIGNS,
  LAYOUT_BREAKPOINTS,
  LAYOUT_DIRECTIONS,
  LAYOUT_GAPS,
  LAYOUT_JUSTIFIES,
  TEXT_COLORS,
  TEXT_SIZES,
} from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Card, CardBody } from "../card/card";
import { Input } from "../input/input";
import { AspectRatio, Container, Grid, GridItem, Heading, Highlight, Row, Stack, Text } from "./layout";

const cards = ["One", "Two", "Three"].map((name) => (
  <Card key={name}>
    <CardBody>{name}</CardBody>
  </Card>
));
const meta = {
  title: "Components/Layout",
  parameters: { layout: "padded" },
  component: Stack,
  args: { gap: "md", direction: "column", align: "stretch", justify: "start", wrap: false, divided: false },
  argTypes: {
    gap: { control: "select", options: LAYOUT_GAPS },
    direction: { control: "select", options: LAYOUT_DIRECTIONS },
    align: { control: "select", options: LAYOUT_ALIGNS },
    justify: { control: "select", options: LAYOUT_JUSTIFIES },
    stackBelow: { control: "select", options: LAYOUT_BREAKPOINTS },
  },
  render: (args) => <Stack {...args}>{cards}</Stack>,
} satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const BelowEachOther: Story = {};
/** Make the window small: they go below each other. */
export const NextToEachOther: Story = {
  args: { direction: "row", stackBelow: "sm" },
  render: ({ gap, align, justify, wrap, divided, stackBelow }) => (
    <Row {...{ gap, align, justify, wrap, divided, stackBelow }}>{cards}</Row>
  ),
};
/** As many columns as fit. */
export const Grids: Story = {
  render: ({ gap }) => (
    <Grid minWidth="140px" gap={gap}>
      <GridItem span="full">
        <Card>
          <CardBody>The whole row</CardBody>
        </Card>
      </GridItem>
      {cards}
    </Grid>
  ),
};
export const Texts: Story = {
  render: () => (
    <Container size="md">
      <Stack gap="lg">
        {HEADING_SIZES.map((size) => (
          <Heading key={size} level={2} size={size}>
            Heading {size}
          </Heading>
        ))}
        {TEXT_SIZES.map((size) => (
          <Text key={size} size={size}>
            Text {size}
          </Text>
        ))}
        <Row wrap>
          {TEXT_COLORS.map((color) => (
            <Text key={color} color={color}>
              {color}
            </Text>
          ))}
        </Row>
        <Text lines={2} style={{ maxWidth: 320 }}>
          This text is much longer than there is room for, so it stops after two lines with three dots. The
          rest is still there for screen readers.
        </Text>
      </Stack>
    </Container>
  ),
};
export const FixedShape: Story = {
  render: () => (
    <AspectRatio ratio="16/9" style={{ maxWidth: 360 }}>
      <div style={{ background: "var(--nexa-color-primary)" }} />
    </AspectRatio>
  ),
};
export const FoundWords: Story = {
  render: function Found() {
    const [query, setQuery] = useState("ap");
    return (
      <Stack>
        <Input label="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Text>
          <Highlight query={query}>Apples, grapes and paper</Highlight>
        </Text>
      </Stack>
    );
  },
};
