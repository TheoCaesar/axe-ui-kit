import { CARD_FOOTER_ALIGNS, CARD_ORIENTATIONS, CARD_SIZES, CARD_VARIANTS } from "@nexa-ui/core";
import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
} from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const footer = (align: unknown) => (align === "start" ? "" : ` align="${align as string}"`);

export default {
  wide: true,
  controls: {
    variant: oneOf(CARD_VARIANTS, "outline"),
    size: oneOf(CARD_SIZES, "md"),
    orientation: oneOf(CARD_ORIENTATIONS, "vertical"),
    footerAlign: oneOf(CARD_FOOTER_ALIGNS, "start", null),
    divided: bool(),
    selected: bool(),
  },
  render: ({ footerAlign, ...props }) => (
    <Card {...props}>
      <CardMedia>
        <div className="demo-picture" role="img" aria-label="Hills at sunset" />
      </CardMedia>
      <CardHeader>
        <CardTitle>Weekend in Lisbon</CardTitle>
        <CardDescription>3 nights</CardDescription>
      </CardHeader>
      <CardBody>A small hotel in the old town.</CardBody>
      <CardFooter align={footerAlign}>
        <Button size="sm">Book</Button>
        <Button size="sm" variant="ghost">
          Details
        </Button>
      </CardFooter>
    </Card>
  ),
  react: (a, { footerAlign }) => `<Card${a}>
  <CardMedia>
    <img src="lisbon.jpg" alt="Hills at sunset" />
  </CardMedia>
  <CardHeader>
    <CardTitle>Weekend in Lisbon</CardTitle>
    <CardDescription>3 nights</CardDescription>
  </CardHeader>
  <CardBody>A small hotel in the old town.</CardBody>
  <CardFooter${footer(footerAlign)}>
    <Button size="sm">Book</Button>
    <Button size="sm" variant="ghost">Details</Button>
  </CardFooter>
</Card>`,
  angular: (a, { footerAlign }) => `<nexa-card${a}>
  <nexa-card-media>
    <img src="lisbon.jpg" alt="Hills at sunset" />
  </nexa-card-media>
  <nexa-card-header>
    <h3 nexaCardTitle>Weekend in Lisbon</h3>
    <p nexaCardDescription>3 nights</p>
  </nexa-card-header>
  <nexa-card-body>A small hotel in the old town.</nexa-card-body>
  <nexa-card-footer${footer(footerAlign)}>
    <button nexaButton size="sm">Book</button>
    <button nexaButton size="sm" variant="ghost">Details</button>
  </nexa-card-footer>
</nexa-card>`,
} satisfies PlaygroundSpec;
