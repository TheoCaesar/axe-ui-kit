import { IMAGE_FITS, IMAGE_RADII } from "@nexa-ui/core";
import { Image } from "@nexa-ui/react";
import { hills } from "../../examples/image/pictures";
import { bool, oneOf, text } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    ratio: oneOf(["16/9", "4/3", "1/1", "3/4"], "16/9"),
    fit: oneOf(IMAGE_FITS, "cover"),
    radius: oneOf(IMAGE_RADII, "md"),
    bordered: bool(),
    caption: text(""),
  },
  always: ["ratio"],
  render: ({ caption, ...props }) => (
    <Image
      src={hills}
      alt="Hills under the sun"
      caption={caption || undefined}
      style={{ width: "18rem" }}
      {...props}
    />
  ),
  react: (a) => `<Image src="/hills.jpg" alt="Hills under the sun"${a} />`,
  angular: (a) => `<nexa-image src="/hills.jpg" alt="Hills under the sun"${a} />`,
} satisfies PlaygroundSpec;
