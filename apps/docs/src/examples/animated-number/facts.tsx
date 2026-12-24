import { AnimatedNumber, Card, CardBody } from "@nexa-ui/react";

const euro = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

export default function Facts() {
  return (
    <div className="demo-cards">
      <Card>
        <CardBody>
          <AnimatedNumber value={8200} suffix="+" locale="en" style={{ fontSize: "1.75rem" }} />
          <div>happy guests</div>
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <AnimatedNumber value={49500} format={euro} locale="en" style={{ fontSize: "1.75rem" }} />
          <div>for the food bank</div>
        </CardBody>
      </Card>
    </div>
  );
}
