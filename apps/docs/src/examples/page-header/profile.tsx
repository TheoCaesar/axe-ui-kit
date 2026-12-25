import { Avatar, Button, PageHeader } from "@nexa-ui/react";

export default function PageHeaderProfileDemo() {
  return (
    <PageHeader
      headingLevel={3}
      align="center"
      variant="filled"
      title="Ada Lovelace"
      description="Mathematician"
      media={<Avatar name="Ada Lovelace" size="xl" />}
      cover={
        <div
          style={{
            height: 100,
            background: "linear-gradient(90deg, var(--nexa-color-primary), var(--nexa-color-accent))",
          }}
        />
      }
      actions={<Button>Follow</Button>}
    />
  );
}
