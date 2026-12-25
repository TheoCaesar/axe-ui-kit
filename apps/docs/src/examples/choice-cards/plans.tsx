import { Badge, ChoiceCard, ChoiceCards } from "@nexa-ui/react";

export default function ChoiceCardsPlansDemo() {
  return (
    <ChoiceCards label="Plan" columns={3} layout="stacked" mark="end" defaultValue="team">
      <ChoiceCard value="start" title="Start" description="For yourself" />
      <ChoiceCard
        value="team"
        title="Team"
        description="Up to 20 people"
        end={<Badge color="success">Popular</Badge>}
      />
      <ChoiceCard value="big" title="Company" description="With your own server" />
    </ChoiceCards>
  );
}
