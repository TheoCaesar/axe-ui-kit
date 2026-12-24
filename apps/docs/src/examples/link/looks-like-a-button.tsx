import { LinkButton } from "@nexa-ui/react";

export default function LooksLikeAButton() {
  return (
    <div className="demo-row">
      <LinkButton href="#examples">Get started</LinkButton>
      <LinkButton href="#examples" variant="secondary">
        Read the docs
      </LinkButton>
    </div>
  );
}
