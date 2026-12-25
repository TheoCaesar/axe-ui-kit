import { Component, signal } from "@angular/core";
import { NexaLoanCalculator } from "@nexa-ui/angular";
import type { LoanValue } from "@nexa-ui/core";

@Component({
  selector: "demo-loan-calculator-mortgage",
  imports: [NexaLoanCalculator],
  template: `
    <nexa-loan-calculator currency="EUR" locale="en" variant="elevated" [(value)]="loan" [limits]="limits" />
  `,
})
export default class Mortgage {
  readonly loan = signal<LoanValue>({ amount: 320_000, rate: 3.8, months: 360, type: "annuity" });
  readonly limits = {
    minAmount: 50_000,
    maxAmount: 800_000,
    amountStep: 5000,
    maxMonths: 360,
    maxRate: 8,
  };
}
