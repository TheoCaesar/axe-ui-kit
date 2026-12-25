import { Avatar, Badge, Breadcrumb, Button, PageHeader } from "@nexa-ui/react";

export default function PageHeaderFullDemo() {
  return (
    <PageHeader
      headingLevel={3}
      title="Website for Acme"
      description="A new shop with 40 pages."
      breadcrumb={<Breadcrumb items={[{ label: "Home", href: "#home" }, { label: "Projects" }]} />}
      media={<Avatar name="Acme" size="lg" />}
      badge={<Badge color="success">Active</Badge>}
      meta="Started on 1 December by Ann Lee"
      actions={
        <>
          <Button variant="secondary">Share</Button>
          <Button>Edit</Button>
        </>
      }
    />
  );
}
