import { Component } from "@angular/core";
import { NEXA_BOTTOM_NAVIGATION } from "@nexa-ui/angular";
import { ICONS } from "../app-data";

@Component({
  selector: "demo-bottom-navigation-scroll",
  imports: [...NEXA_BOTTOM_NAVIGATION],
  template: `
    <div style="height: 260px; overflow-y: auto" tabindex="0" role="region" aria-label="A small page">
      <p style="min-height: 480px">Scroll down, and up again.</p>
      <nav nexaBottomNavigation aria-label="Main" position="sticky" value="home" hideOnScroll>
        <li>
          <button nexaBottomNavigationItem value="home">
            <svg
              nexaBottomNavigationIcon
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path [attr.d]="icons.home" />
            </svg>
            Home
          </button>
        </li>
        <li>
          <button nexaBottomNavigationItem value="search">
            <svg
              nexaBottomNavigationIcon
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path [attr.d]="icons.search" />
            </svg>
            Search
          </button>
        </li>
        <li>
          <button nexaBottomNavigationItem value="mail" badge="3" badgeLabel="3 new">
            <svg
              nexaBottomNavigationIcon
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path [attr.d]="icons.mail" />
            </svg>
            Mail
          </button>
        </li>
      </nav>
    </div>
  `,
})
export default class BottomNavigationScrollDemo {
  readonly icons = ICONS;
}
