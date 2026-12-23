import { Component } from "@angular/core";
import { NEXA_LIST } from "@nexa-ui/angular";

@Component({
  selector: "demo-list-markers",
  imports: [NEXA_LIST],
  template: `
    <div class="demo-field">
      <ul nexaList marker="check" size="sm">
        <li nexaListItem>Unlimited projects</li>
        <li nexaListItem>Help by email</li>
      </ul>
      <ol nexaList size="sm">
        <li nexaListItem>Install the packages</li>
        <li nexaListItem>Add the styles</li>
        <li nexaListItem>Use a component</li>
      </ol>
    </div>
  `,
})
export default class Markers {}
