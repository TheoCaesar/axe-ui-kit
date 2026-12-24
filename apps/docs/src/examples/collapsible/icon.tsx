import { Collapsible } from "@nexa-ui/react";

const box = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
    <path d="M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8" />
  </svg>
);

export default function Icon() {
  return (
    <Collapsible label="Shipping" description="Two working days" icon={box} variant="subtle" defaultOpen>
      You get a mail with a link, so you can see where your order is.
    </Collapsible>
  );
}
