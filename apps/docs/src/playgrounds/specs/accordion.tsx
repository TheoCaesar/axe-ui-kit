import { ACCORDION_CHEVRON_POSITIONS, ACCORDION_SIZES, ACCORDION_VARIANTS } from "@nexa-ui/core";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@nexa-ui/react";
import { bool, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

export default {
  wide: true,
  controls: {
    variant: oneOf(ACCORDION_VARIANTS, "line"),
    size: oneOf(ACCORDION_SIZES, "md"),
    chevronPosition: oneOf(ACCORDION_CHEVRON_POSITIONS, "end"),
    multiple: bool(),
    bordered: bool(),
    collapsible: bool(true),
    disabled: bool(),
  },
  render: (props) => (
    <Accordion defaultValue={["shipping"]} {...props}>
      <AccordionItem value="shipping">
        <AccordionTrigger>How long does shipping take?</AccordionTrigger>
        <AccordionContent>Two to four working days.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="returns">
        <AccordionTrigger>Can I return an item?</AccordionTrigger>
        <AccordionContent>Yes, within 30 days and free of charge.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  react: (a) => `<Accordion defaultValue={["shipping"]}${a}>
  <AccordionItem value="shipping">
    <AccordionTrigger>How long does shipping take?</AccordionTrigger>
    <AccordionContent>Two to four working days.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="returns">
    <AccordionTrigger>Can I return an item?</AccordionTrigger>
    <AccordionContent>Yes, within 30 days and free of charge.</AccordionContent>
  </AccordionItem>
</Accordion>`,
  angular: (a) => `<nexa-accordion [value]="['shipping']"${a}>
  <nexa-accordion-item value="shipping" heading="How long does shipping take?">
    Two to four working days.
  </nexa-accordion-item>
  <nexa-accordion-item value="returns" heading="Can I return an item?">
    Yes, within 30 days and free of charge.
  </nexa-accordion-item>
</nexa-accordion>`,
} satisfies PlaygroundSpec;
