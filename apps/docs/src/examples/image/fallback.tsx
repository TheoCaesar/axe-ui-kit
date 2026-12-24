import { Image } from "@nexa-ui/react";

export default function Fallback() {
  return <Image src="data:image/png,broken" alt="Our team" ratio="16/9" style={{ width: "18rem" }} />;
}
