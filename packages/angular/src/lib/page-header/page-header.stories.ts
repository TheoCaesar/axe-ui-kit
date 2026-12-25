import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { PAGE_HEADER_ALIGNS, PAGE_HEADER_SIZES, SURFACE_VARIANTS } from "@nexa-ui/core";
import { NexaAvatar } from "../avatar/avatar";
import { NexaBadge } from "../badge/badge";
import { NexaBreadcrumb } from "../breadcrumb/breadcrumb";
import { NexaButton } from "../button/button";
import { show } from "../finance/finance-story";
import { NEXA_PAGE_HEADER } from "./page-header";

const imports = [NexaAvatar, NexaBadge, NexaBreadcrumb, NexaButton, ...NEXA_PAGE_HEADER];
const actions =
  '<button nexaButton nexaPageHeaderAction variant="secondary">Share</button><button nexaButton nexaPageHeaderAction>New invoice</button>';
const meta: Meta = {
  title: "Components/PageHeader",
  parameters: { layout: "padded" },
  args: {
    pageTitle: "Invoices",
    description: "Everything you sent this year.",
    size: "md",
    align: "start",
    variant: "plain",
    bordered: false,
    sticky: false,
    loading: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: PAGE_HEADER_SIZES },
    align: { control: "inline-radio", options: PAGE_HEADER_ALIGNS },
    variant: { control: "select", options: SURFACE_VARIANTS },
  },
  render: show("nexa-page-header", { imports, inside: actions }),
};
export default meta;
type Story = StoryObj;

export const Default: Story = {};
export const Everything: Story = {
  args: { pageTitle: "Website for Acme" },
  render: show("nexa-page-header", {
    imports,
    props: () => ({ path: [{ label: "Home", href: "#home" }, { label: "Projects" }] }),
    inside: `<nexa-breadcrumb [items]="path" /><nexa-avatar nexaPageHeaderMedia name="Acme" size="lg" />
      <span nexaBadge nexaPageHeaderBadge color="success">Active</span>
      <span nexaPageHeaderMeta>Started on 1 December by Ann Lee</span>${actions}`,
  }),
};
export const BackButton: Story = {
  render: show("nexa-page-header", {
    imports,
    inside: actions,
    props: () => ({ went: false }),
    more: `[backLabel]="went ? 'You went back' : 'All invoices'" (back)="went = true"`,
  }),
};
export const Profile: Story = {
  args: { pageTitle: "Ada Lovelace", description: "Mathematician", align: "center", variant: "filled" },
  render: show("nexa-page-header", {
    imports,
    inside: `<div nexaPageHeaderCover style="height: 120px; background: linear-gradient(90deg, var(--nexa-color-primary), var(--nexa-color-accent))"></div>
      <nexa-avatar nexaPageHeaderMedia name="Ada Lovelace" size="xl" />${actions}`,
  }),
};
export const Loading: Story = { args: { loading: true } };
/** Scroll down. */
export const StaysOnTop: Story = {
  args: { sticky: true },
  render: show("nexa-page-header", {
    imports,
    around: "height: 260px; overflow-y: auto",
    inside: actions,
    props: () => ({ rows: Array.from({ length: 12 }, (_, i) => i + 1) }),
    after: "@for (row of rows; track row) { <p>Row {{ row }}</p> }",
  }),
};
