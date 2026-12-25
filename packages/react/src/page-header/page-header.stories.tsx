import { PAGE_HEADER_ALIGNS, PAGE_HEADER_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Breadcrumb } from "../breadcrumb/breadcrumb";
import { Button } from "../button/button";
import { PageHeader } from "./page-header";

const actions = (
  <>
    <Button variant="secondary">Share</Button>
    <Button>New invoice</Button>
  </>
);
const meta = {
  title: "Components/PageHeader",
  parameters: { layout: "padded" },
  component: PageHeader,
  args: {
    title: "Invoices",
    description: "Everything you sent this year.",
    size: "md",
    align: "start",
    variant: "plain",
    bordered: false,
    sticky: false,
    loading: false,
    actions,
  },
  argTypes: {
    size: { control: "inline-radio", options: PAGE_HEADER_SIZES },
    align: { control: "inline-radio", options: PAGE_HEADER_ALIGNS },
    variant: { control: "select", options: SURFACE_VARIANTS },
    actions: { control: false },
  },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Everything: Story = {
  args: {
    title: "Website for Acme",
    breadcrumb: <Breadcrumb items={[{ label: "Home", href: "#home" }, { label: "Projects" }]} />,
    media: <Avatar name="Acme" size="lg" />,
    badge: <Badge color="success">Active</Badge>,
    meta: "Started on 1 December by Ann Lee",
  },
};
export const BackButton: Story = {
  render: function Back(args) {
    const [went, setWent] = useState(false);
    return (
      <PageHeader
        {...args}
        backLabel={went ? "You went back" : "All invoices"}
        onBack={() => setWent(true)}
      />
    );
  },
};
export const Profile: Story = {
  args: {
    title: "Ada Lovelace",
    description: "Mathematician",
    align: "center",
    variant: "filled",
    media: <Avatar name="Ada Lovelace" size="xl" />,
    cover: (
      <div
        style={{
          height: 120,
          background: "linear-gradient(90deg, var(--nexa-color-primary), var(--nexa-color-accent))",
        }}
      />
    ),
  },
};
export const Loading: Story = { args: { loading: true } };
/** Scroll down. */
export const StaysOnTop: Story = {
  args: { sticky: true },
  render: (args) => (
    <div style={{ height: 260, overflowY: "auto" }} tabIndex={0} role="region" aria-label="Page">
      <PageHeader {...args} />
      {Array.from({ length: 12 }, (_, i) => (
        <p key={i}>Row {i + 1}</p>
      ))}
    </div>
  ),
};
