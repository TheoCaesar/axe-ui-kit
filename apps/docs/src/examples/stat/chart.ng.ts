import { Component } from "@angular/core";
import { NEXA_STAT } from "@nexa-ui/angular";

@Component({
  selector: "demo-stat-chart",
  imports: [NEXA_STAT],
  template: `
    <nexa-stat label="Sign-ups" [value]="932" [change]="18" helpText="this month">
      <svg
        nexaStatChart
        role="img"
        aria-label="Rising through the month"
        viewBox="0 0 160 40"
        width="160"
        height="40"
        fill="none"
        stroke="var(--nexa-color-primary)"
        stroke-width="2"
      >
        <path d="M2 34 22 30 42 32 62 22 82 25 102 14 122 17 142 8 158 4" />
      </svg>
    </nexa-stat>
  `,
})
export default class Chart {}
