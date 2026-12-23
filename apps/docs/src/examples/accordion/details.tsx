import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@nexa-ui/react";

const person = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
);

export default function Details() {
  return (
    <Accordion variant="separated" defaultValue={["profile"]}>
      <AccordionItem value="profile">
        <AccordionTrigger icon={person} description="Name, photo and contact details">
          Profile
        </AccordionTrigger>
        <AccordionContent>Your profile is visible to your team.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionTrigger description="Only for administrators">Billing</AccordionTrigger>
        <AccordionContent>Invoices</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
