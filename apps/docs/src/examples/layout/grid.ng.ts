import { Component } from "@angular/core";
import { NEXA_CARD, NEXA_LAYOUT } from "@nexa-ui/angular";

@Component({
  selector: "demo-layout-grid",
  imports: [...NEXA_CARD, ...NEXA_LAYOUT],
  template: `
    <div nexaGrid minWidth="140px" gap="md">
      <div nexaGridItem span="full">
        <div nexaCard size="sm"><div nexaCardBody>The whole row</div></div>
      </div>
      <div nexaCard size="sm"><div nexaCardBody>One</div></div>
      <div nexaCard size="sm"><div nexaCardBody>Two</div></div>
      <div nexaCard size="sm"><div nexaCardBody>Three</div></div>
    </div>
  `,
})
export default class LayoutGridDemo {}
