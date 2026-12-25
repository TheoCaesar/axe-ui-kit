import { Component } from "@angular/core";
import { NEXA_PAGE_HEADER, NexaButton } from "@nexa-ui/angular";
import { Play } from "../play.ng";

@Component({
  selector: "play-page-header",
  imports: [...NEXA_PAGE_HEADER, NexaButton],
  template: `
    <nexa-page-header
      headingLevel="2"
      [pageTitle]="args().title"
      [description]="args().description"
      [size]="args().size"
      [align]="args().align"
      [variant]="args().variant"
      [bordered]="args().bordered"
      [loading]="args().loading"
    >
      <button nexaButton nexaPageHeaderAction>New invoice</button>
    </nexa-page-header>
  `,
})
export default class PlayPageHeader extends Play {}
