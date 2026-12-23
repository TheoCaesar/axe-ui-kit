import { Rating } from "@nexa-ui/react";

const names = ["Very bad", "Bad", "Fine", "Good", "Very good"];

export default function Names() {
  return (
    <Rating
      label="How was your stay?"
      defaultValue={4}
      clearable
      showLabel
      getLabel={(value) => names[value - 1] ?? ""}
    />
  );
}
