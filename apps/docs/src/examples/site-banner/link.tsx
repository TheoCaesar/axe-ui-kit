import { Link, SiteBanner } from "@nexa-ui/react";

export default function WithLink() {
  return (
    <SiteBanner
      color="accent"
      closable
      action={
        <Link href="#examples" color="inherit">
          See the photos
        </Link>
      }
    >
      Our new office is open.
    </SiteBanner>
  );
}
