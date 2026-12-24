import { TruncatedText } from "@nexa-ui/react";

export default function Text() {
  return (
    <TruncatedText lines={2} style={{ maxWidth: "24rem" }}>
      We stayed three nights and would come back tomorrow. The room looks out over the garden, breakfast is
      until eleven, and the owner knows every path in the hills. Only the bed is a little soft. Bring shoes
      that can get wet, because the best walk goes through the river.
    </TruncatedText>
  );
}
