import { Rating } from "@nexa-ui/react";

export default function Icons() {
  return (
    <Rating
      label="How much do you like it?"
      color="danger"
      icon="♥"
      emptyIcon="♡"
      allowHalf
      defaultValue={3.5}
    />
  );
}
