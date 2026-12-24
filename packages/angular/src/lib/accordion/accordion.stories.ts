import { ACCORDION_CHEVRON_POSITIONS, ACCORDION_SIZES, ACCORDION_VARIANTS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { signal } from "@angular/core";
import { NexaButton } from "../button/button";
import { NEXA_ACCORDION } from "./accordion";

type Args = {
  variant: (typeof ACCORDION_VARIANTS)[number];
  size: (typeof ACCORDION_SIZES)[number];
  chevronPosition: (typeof ACCORDION_CHEVRON_POSITIONS)[number];
  multiple: boolean;
  collapsible: boolean;
  disabled: boolean;
  value: string[];
};

const imports = [...NEXA_ACCORDION];
const items = `
  <nexa-accordion-item value="shipping" heading="How long does shipping take?">
    Two to four working days. You get a tracking link by email.
  </nexa-accordion-item>
  <nexa-accordion-item value="returns" heading="Can I return an item?">
    Yes, within 30 days and free of charge, as long as it is unused.
  </nexa-accordion-item>
  <nexa-accordion-item value="payment" heading="Which payment methods do you accept?">
    Cards, bank transfer and most mobile wallets.
  </nexa-accordion-item>`;

const meta: Meta<Args> = {
  title: "Components/Accordion",
  args: {
    variant: "line",
    size: "md",
    chevronPosition: "end",
    multiple: false,
    collapsible: true,
    disabled: false,
    value: ["shipping"],
  },
  argTypes: {
    variant: { control: "inline-radio", options: ACCORDION_VARIANTS },
    size: { control: "inline-radio", options: ACCORDION_SIZES },
    chevronPosition: { control: "inline-radio", options: ACCORDION_CHEVRON_POSITIONS },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports },
    template: `<div style="width: min(32rem, 90vw)">
      <nexa-accordion [variant]="variant" [size]="size" [chevronPosition]="chevronPosition" [multiple]="multiple"
        [collapsible]="collapsible" [disabled]="disabled" [(value)]="value">${items}</nexa-accordion>
    </div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

export const Line: Story = {};
export const Contained: Story = { args: { variant: "contained" } };
export const Separated: Story = { args: { variant: "separated" } };
export const Plain: Story = { args: { variant: "plain" } };
export const Multiple: Story = { args: { multiple: true, value: ["shipping", "payment"] } };
export const AlwaysOneOpen: Story = { args: { collapsible: false } };
export const ChevronAtStart: Story = { args: { chevronPosition: "start", variant: "contained" } };

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(32rem, 90vw); display: grid; gap: 2rem">
      <nexa-accordion size="sm" variant="contained">${items}</nexa-accordion>
      <nexa-accordion size="md" variant="contained">${items}</nexa-accordion>
      <nexa-accordion size="lg" variant="contained">${items}</nexa-accordion>
    </div>`,
  }),
};

export const IconsAndDescriptions: Story = {
  render: () => ({
    moduleMetadata: { imports },
    template: `<div style="width: min(32rem, 90vw)">
      <nexa-accordion variant="separated" [value]="['profile']">
        <nexa-accordion-item value="profile" heading="Profile" description="Name, photo and contact details">
          <svg nexaAccordionIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
          </svg>
          Your profile is visible to your team.
        </nexa-accordion-item>
        <nexa-accordion-item value="billing" heading="Billing" description="Only for administrators" disabled>
          Invoices
        </nexa-accordion-item>
      </nexa-accordion>
    </div>`,
  }),
};

export const Controlled: Story = {
  render: () => {
    const open = signal<readonly string[]>([]);
    return {
      props: {
        open,
        toggleAll: () => open.set(open().length ? [] : ["shipping", "returns", "payment"]),
      },
      moduleMetadata: { imports: [...imports, NexaButton] },
      template: `<div style="width: min(32rem, 90vw)">
        <button nexaButton size="sm" variant="secondary" (click)="toggleAll()">
          {{ open().length ? "Close all" : "Open all" }}
        </button>
        <nexa-accordion multiple [value]="open()" (valueChange)="open.set($event)">${items}</nexa-accordion>
      </div>`,
    };
  },
};

export const Bordered: Story = {
  render: () => ({
    moduleMetadata: { imports: [...NEXA_ACCORDION] },
    template: `<div style="display: flex; gap: 16px; align-items: flex-start">
      @for (bordered of [false, true]; track bordered) {
        <nexa-accordion [bordered]="bordered" style="width: 280px"><nexa-accordion-item value="a" heading="Can I return an item?">Yes, within 30 days.</nexa-accordion-item><nexa-accordion-item value="b" heading="Is it free?">Yes.</nexa-accordion-item></nexa-accordion>
      }
    </div>`,
  }),
};
