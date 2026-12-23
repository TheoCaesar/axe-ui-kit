import {
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLink,
  CardTitle,
} from "@nexa-ui/react";
import { useState } from "react";

const trips = [
  { name: "Lisbon", nights: 3, text: "Trams, tiles and custard tarts." },
  { name: "Oslo", nights: 4, text: "Museums, saunas and the fjord." },
];

export default function Links() {
  const [saved, setSaved] = useState<string[]>([]);
  return (
    <div className="demo-cards">
      {trips.map(({ name, nights, text }) => (
        <Card key={name}>
          <CardHeader>
            <CardTitle>
              <CardLink href={`#${name}`}>{name}</CardLink>
            </CardTitle>
            <CardDescription>{nights} nights</CardDescription>
          </CardHeader>
          <CardBody>{text}</CardBody>
          <CardFooter>
            <Button
              size="sm"
              variant="secondary"
              disabled={saved.includes(name)}
              onClick={() => setSaved([...saved, name])}
            >
              {saved.includes(name) ? "Saved" : "Save"}
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
