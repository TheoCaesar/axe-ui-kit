import { Link } from "@nexa-ui/react";

export default function InText() {
  return (
    <p>
      You can change your plan at any time. <Link href="#examples">See our prices</Link> or read{" "}
      <Link href="https://example.com" external>
        how billing works
      </Link>
      .
    </p>
  );
}
