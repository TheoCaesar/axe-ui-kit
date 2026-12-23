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

export default function Horizontal() {
  return (
    <Card orientation="horizontal">
      <CardMedia>
        <div className="demo-picture" role="img" aria-label="Hills at sunset" />
      </CardMedia>
      <CardHeader>
        <CardTitle>Weekend in Lisbon</CardTitle>
        <CardDescription>3 nights, breakfast included</CardDescription>
      </CardHeader>
      <CardBody>A small hotel in the old town, close to the tram and the river.</CardBody>
      <CardFooter align="end">
        <Button size="sm">Book</Button>
      </CardFooter>
    </Card>
  );
}
