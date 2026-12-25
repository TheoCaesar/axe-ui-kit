import { Component } from "@angular/core";
import { NEXA_PAGE_HEADER, NexaAvatar, NexaBadge, NexaBreadcrumb, NexaButton } from "@nexa-ui/angular";

@Component({
  selector: "demo-page-header-full",
  imports: [...NEXA_PAGE_HEADER, NexaAvatar, NexaBadge, NexaBreadcrumb, NexaButton],
  template: `
    <nexa-page-header headingLevel="3" pageTitle="Website for Acme" description="A new shop with 40 pages.">
      <nexa-breadcrumb [items]="path" />
      <nexa-avatar nexaPageHeaderMedia name="Acme" size="lg" />
      <span nexaBadge nexaPageHeaderBadge color="success">Active</span>
      <span nexaPageHeaderMeta>Started on 1 December by Ann Lee</span>
      <button nexaButton nexaPageHeaderAction variant="secondary">Share</button>
      <button nexaButton nexaPageHeaderAction>Edit</button>
    </nexa-page-header>
  `,
})
export default class PageHeaderFullDemo {
  readonly path = [{ label: "Home", href: "#home" }, { label: "Projects" }];
}
