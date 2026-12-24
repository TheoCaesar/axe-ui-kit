import { ACCORDION_CHEVRON_POSITIONS, ACCORDION_SIZES, ACCORDION_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  type AccordionProps,
} from "./accordion";

const faq = [
  ["shipping", "How long does shipping take?", "Two to four working days. You get a tracking link by email."],
  ["returns", "Can I return an item?", "Yes, within 30 days and free of charge, as long as it is unused."],
  ["payment", "Which payment methods do you accept?", "Cards, bank transfer and most mobile wallets."],
] as const;

const Items = () =>
  faq.map(([value, question, answer]) => (
    <AccordionItem key={value} value={value}>
      <AccordionTrigger>{question}</AccordionTrigger>
      <AccordionContent>{answer}</AccordionContent>
    </AccordionItem>
  ));

const meta = {
  title: "Components/Accordion",
  component: Accordion,
  args: {
    variant: "line",
    size: "md",
    chevronPosition: "end",
    multiple: false,
    collapsible: true,
    disabled: false,
    defaultValue: ["shipping"],
  },
  argTypes: {
    variant: { control: "inline-radio", options: ACCORDION_VARIANTS },
    size: { control: "inline-radio", options: ACCORDION_SIZES },
    chevronPosition: { control: "inline-radio", options: ACCORDION_CHEVRON_POSITIONS },
  },
  render: (args) => (
    <div style={{ width: "min(32rem, 90vw)" }}>
      <Accordion {...args}>
        <Items />
      </Accordion>
    </div>
  ),
} satisfies Meta<AccordionProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Contained: Story = { args: { variant: "contained" } };
export const Separated: Story = { args: { variant: "separated" } };
export const Plain: Story = { args: { variant: "plain" } };
export const Multiple: Story = { args: { multiple: true, defaultValue: ["shipping", "payment"] } };
export const AlwaysOneOpen: Story = { args: { collapsible: false } };
export const ChevronAtStart: Story = { args: { chevronPosition: "start", variant: "contained" } };

export const Sizes: Story = {
  render: () => (
    <div style={{ width: "min(32rem, 90vw)", display: "grid", gap: "2rem" }}>
      {ACCORDION_SIZES.map((size) => (
        <Accordion key={size} size={size} variant="contained">
          <Items />
        </Accordion>
      ))}
    </div>
  ),
};

export const IconsAndDescriptions: Story = {
  render: () => (
    <div style={{ width: "min(32rem, 90vw)" }}>
      <Accordion variant="separated" defaultValue={["profile"]}>
        <AccordionItem value="profile">
          <AccordionTrigger
            description="Name, photo and contact details"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
              </svg>
            }
          >
            Profile
          </AccordionTrigger>
          <AccordionContent>Your profile is visible to your team.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="billing" disabled>
          <AccordionTrigger description="Only for administrators">Billing</AccordionTrigger>
          <AccordionContent>Invoices</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

export const Controlled: Story = {
  render: function Render() {
    const all = faq.map(([value]) => value);
    const [open, setOpen] = useState<readonly string[]>([]);
    return (
      <div style={{ width: "min(32rem, 90vw)" }}>
        <Button size="sm" variant="secondary" onClick={() => setOpen(open.length ? [] : all)}>
          {open.length ? "Close all" : "Open all"}
        </Button>
        <Accordion multiple value={open} onValueChange={setOpen}>
          <Items />
        </Accordion>
      </div>
    );
  },
};

/** Without and with `bordered`. You rarely need it: the colour is enough on most pages. */
export const Bordered: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
      {[false, true].map((bordered) => (
        <Accordion key={String(bordered)} bordered={bordered} style={{ width: 280 }}>
          <AccordionItem value="a">
            <AccordionTrigger>Can I return an item?</AccordionTrigger>
            <AccordionContent>Yes, within 30 days.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Is it free?</AccordionTrigger>
            <AccordionContent>Yes.</AccordionContent>
          </AccordionItem>
        </Accordion>
      ))}
    </div>
  ),
};
