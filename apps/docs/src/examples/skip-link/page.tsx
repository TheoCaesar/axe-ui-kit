import { SkipLink } from "@nexa-ui/react";

export default function Page() {
  return (
    <div>
      <SkipLink href="#skip-demo-main" />
      <nav aria-label="Example" className="demo-row">
        <a href="#examples">Home</a> <a href="#examples">Prices</a> <a href="#examples">Help</a>
      </nav>
      <div id="skip-demo-main">
        <p>The content of the page.</p>
      </div>
    </div>
  );
}
