import { CopyButton } from "@nexa-ui/react";

export default function MadeWhenPressed() {
  return <CopyButton value={() => location.href} labels={{ copy: "Copy link", copied: "Link copied" }} />;
}
