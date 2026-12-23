import type { Meta, StoryObj } from "@storybook/react-vite";
import { CARD_ORIENTATIONS, CARD_SIZES, CARD_VARIANTS } from "@nexa-ui/core";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Button } from "../button/button";
import {
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardMedia,
  CardTitle,
} from "./card";

const meta = {
  title: "Components/Card",
  component: Card,
  argTypes: {
    variant: { control: "select", options: CARD_VARIANTS },
    size: { control: "select", options: CARD_SIZES },
    orientation: { control: "select", options: CARD_ORIENTATIONS },
  },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A drawn picture, so the stories need no network. */
const Picture = ({ hue = 230 }: { hue?: number }) => (
  <div
    role="img"
    aria-label="Hills at sunset"
    style={{
      width: "100%",
      height: "100%",
      minHeight: 120,
      background: `radial-gradient(circle at 70% 35%, hsl(${hue + 150} 90% 75%) 0 12%, transparent 13%), linear-gradient(160deg, hsl(${hue} 80% 70%), hsl(${hue + 60} 75% 60%))`,
    }}
  />
);
const grid = { display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" };

export const Default: Story = {
  render: (args) => (
    <Card {...args} style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>Weekend in Lisbon</CardTitle>
        <CardDescription>3 nights, breakfast included</CardDescription>
      </CardHeader>
      <CardBody>A small hotel in the old town, close to the tram and the river.</CardBody>
      <CardFooter>
        <Button size="sm">Book</Button>
        <Button size="sm" variant="ghost">
          Details
        </Button>
      </CardFooter>
    </Card>
  ),
};

/** Every variant in every size. */
export const Matrix: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 24 }}>
      {CARD_SIZES.map((size) => (
        <div key={size} style={grid}>
          {CARD_VARIANTS.map((variant) => (
            <Card key={variant} variant={variant} size={size}>
              <CardHeader>
                <CardTitle>{variant}</CardTitle>
                <CardDescription>{size}</CardDescription>
              </CardHeader>
              <CardBody>Groups what belongs together.</CardBody>
            </Card>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const WithMedia: Story = {
  render: () => (
    <div style={grid}>
      <Card>
        <CardMedia ratio="16 / 9">
          <Picture />
        </CardMedia>
        <CardHeader>
          <CardTitle>On top</CardTitle>
        </CardHeader>
        <CardBody>The picture keeps its shape.</CardBody>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>At the bottom</CardTitle>
        </CardHeader>
        <CardBody>The same, after the text.</CardBody>
        <CardMedia ratio="16 / 9">
          <Picture hue={120} />
        </CardMedia>
      </Card>
    </div>
  ),
};

/** The picture is next to the text, and goes on top on a small screen. */
export const Horizontal: Story = {
  render: () => (
    <Card orientation="horizontal" style={{ maxWidth: 560 }}>
      <CardMedia>
        <Picture />
      </CardMedia>
      <CardHeader>
        <CardTitle>Weekend in Lisbon</CardTitle>
        <CardDescription>3 nights</CardDescription>
      </CardHeader>
      <CardBody>A small hotel in the old town, close to the tram and the river.</CardBody>
      <CardFooter align="end">
        <Button size="sm">Book</Button>
      </CardFooter>
    </Card>
  ),
};

export const HeaderAndDividers: Story = {
  render: () => (
    <Card divided style={{ maxWidth: 420 }}>
      <CardHeader
        start={<Avatar name="Ada Lovelace" />}
        action={
          <Button size="sm" variant="ghost">
            Follow
          </Button>
        }
      >
        <CardTitle>Ada Lovelace</CardTitle>
        <CardDescription>Mathematician</CardDescription>
      </CardHeader>
      <CardBody>Wrote the first program, for a machine that was never finished.</CardBody>
      <CardFooter align="between">
        <span>12 followers</span>
        <Button size="sm" variant="secondary">
          Message
        </Button>
      </CardFooter>
    </Card>
  ),
};

/** The whole card is a link, and the button in it still works by itself. */
export const Clickable: Story = {
  render: () => (
    <div style={grid}>
      {CARD_VARIANTS.map((variant) => (
        <Card key={variant} variant={variant}>
          <CardHeader
            action={
              <Button size="sm" variant="ghost" onClick={() => alert("Saved")}>
                Save
              </Button>
            }
          >
            <CardTitle>
              <CardLink href="#lisbon">{variant}</CardLink>
            </CardTitle>
          </CardHeader>
          <CardBody>Click anywhere on this card.</CardBody>
        </Card>
      ))}
    </div>
  ),
};

const PLANS = [
  { name: "Free", price: "€0" },
  { name: "Team", price: "€12" },
  { name: "Company", price: "€40" },
];
function PlansDemo() {
  const [plan, setPlan] = useState("Team");
  return (
    <div role="group" aria-label="Plan" style={grid}>
      {PLANS.map(({ name, price }) => (
        <Card key={name} selected={plan === name}>
          <CardHeader>
            <CardTitle>
              <CardLink aria-pressed={plan === name} onClick={() => setPlan(name)}>
                {name}
              </CardLink>
            </CardTitle>
            <CardDescription>{price} a month</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
export const Selectable: Story = { render: () => <PlansDemo /> };
