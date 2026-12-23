import { Component } from "@angular/core";
import { NEXA_ACCORDION } from "@nexa-ui/angular";

@Component({
  selector: "demo-accordion-details",
  imports: [NEXA_ACCORDION],
  template: `
    <nexa-accordion variant="separated" [value]="['profile']">
      <nexa-accordion-item value="profile" heading="Profile" description="Name, photo and contact details">
        <svg nexaAccordionIcon viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
        Your profile is visible to your team.
      </nexa-accordion-item>
      <nexa-accordion-item value="billing" heading="Billing" description="Only for administrators" disabled>
        Invoices
      </nexa-accordion-item>
    </nexa-accordion>
  `,
})
export default class Details {}
