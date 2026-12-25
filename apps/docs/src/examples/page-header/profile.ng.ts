import { Component } from "@angular/core";
import { NEXA_PAGE_HEADER, NexaAvatar, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-page-header-profile",
  imports: [...NEXA_PAGE_HEADER, NexaAvatar, NexaButton],
  template: `
    <nexa-page-header
      headingLevel="3"
      align="center"
      variant="filled"
      pageTitle="Ada Lovelace"
      description="Mathematician"
    >
      <div
        nexaPageHeaderCover
        style="height: 100px; background: linear-gradient(90deg, var(--nexa-color-primary), var(--nexa-color-accent))"
      ></div>
      <nexa-avatar nexaPageHeaderMedia name="Ada Lovelace" size="xl" />
      <button nexaButton nexaPageHeaderAction>Follow</button>
    </nexa-page-header>
  `,
})
export default class PageHeaderProfileDemo {}
