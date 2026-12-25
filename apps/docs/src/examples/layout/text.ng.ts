import { Component } from "@angular/core";
import { NEXA_LAYOUT } from "@nexa-ui/angular";

@Component({
  selector: "demo-layout-text",
  imports: [...NEXA_LAYOUT],
  template: `
    <div nexaStack>
      <h3 nexaHeading textSize="xl">A large heading of level 3</h3>
      <p nexaText lines="2">
        This text is longer than there is room for, so it stops after two lines, with three dots at the end.
        Screen readers still read all of it, and so does the search of your browser.
      </p>
      <p nexaText textSize="sm" textColor="muted" tabular>1,204 readers</p>
    </div>
  `,
})
export default class LayoutTextDemo {}
