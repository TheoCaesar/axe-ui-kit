import { AspectRatio } from "@nexa-ui/react";

export default function LayoutRatioDemo() {
  return (
    <AspectRatio ratio="16/9">
      <div
        style={{ background: "linear-gradient(120deg, var(--nexa-color-primary), var(--nexa-color-accent))" }}
      />
    </AspectRatio>
  );
}
