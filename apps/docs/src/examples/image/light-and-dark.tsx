import { Image } from "@nexa-ui/react";
import { hills, hillsAtNight } from "./pictures";

export default function LightAndDark() {
  return (
    <Image
      src={hills}
      darkSrc={hillsAtNight}
      alt="Hills"
      ratio="16/9"
      caption="The hills behind the village"
      style={{ width: "18rem" }}
    />
  );
}
