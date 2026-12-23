import { Card, CardDescription, CardHeader, CardLink, CardTitle } from "@nexa-ui/react";
import { useState } from "react";

const plans = [
  { name: "Free", price: "€0 a month" },
  { name: "Team", price: "€12 a month" },
  { name: "Company", price: "€40 a month" },
];

export default function Choose() {
  const [plan, setPlan] = useState("Team");
  return (
    <div className="demo-cards" role="group" aria-label="Plan">
      {plans.map(({ name, price }) => (
        <Card key={name} size="sm" selected={plan === name}>
          <CardHeader>
            <CardTitle>
              <CardLink aria-pressed={plan === name} onClick={() => setPlan(name)}>
                {name}
              </CardLink>
            </CardTitle>
            <CardDescription>{price}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
