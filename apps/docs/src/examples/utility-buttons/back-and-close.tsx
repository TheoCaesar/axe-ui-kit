import { BackButton, CloseButton } from "@nexa-ui/react";

export default function BackAndClose() {
  return (
    <div className="demo-row">
      <BackButton href="#examples">All orders</BackButton>
      <BackButton href="#examples" iconOnly />
      <CloseButton label="Close the panel" />
    </div>
  );
}
