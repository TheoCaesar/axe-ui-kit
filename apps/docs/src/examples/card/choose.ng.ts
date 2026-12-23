import { Component, signal } from "@angular/core";
import { NEXA_CARD } from "@nexa-ui/angular";

@Component({
  selector: "demo-card-choose",
  imports: [NEXA_CARD],
  template: `
    <div class="demo-cards" role="group" aria-label="Plan">
      @for (one of plans; track one.name) {
        <nexa-card size="sm" [selected]="plan() === one.name">
          <nexa-card-header>
            <h3 nexaCardTitle>
              <button nexaCardLink [attr.aria-pressed]="plan() === one.name" (click)="plan.set(one.name)">
                {{ one.name }}
              </button>
            </h3>
            <p nexaCardDescription>{{ one.price }}</p>
          </nexa-card-header>
        </nexa-card>
      }
    </div>
  `,
})
export default class Choose {
  readonly plans = [
    { name: "Free", price: "€0 a month" },
    { name: "Team", price: "€12 a month" },
    { name: "Company", price: "€40 a month" },
  ];
  readonly plan = signal("Team");
}
