import { ChoiceCard, ChoiceCards } from "@nexa-ui/react";

export default function ChoiceCardsDetailsDemo() {
  return (
    <ChoiceCards label="Delivery" defaultValue="post">
      <ChoiceCard value="post" title="By post">
        It takes two days.
      </ChoiceCard>
      <ChoiceCard value="shop" title="Pick it up">
        The shop is open until six.
      </ChoiceCard>
    </ChoiceCards>
  );
}
