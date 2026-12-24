import { StoreButton } from "@nexa-ui/react";

export default function TwoStores() {
  return (
    <div className="demo-row">
      <StoreButton store="app-store" href="https://example.com/ios" />
      <StoreButton store="google-play" href="https://example.com/android" />
    </div>
  );
}
