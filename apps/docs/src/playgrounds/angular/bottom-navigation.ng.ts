import { Component } from "@angular/core";
import { NEXA_BOTTOM_NAVIGATION } from "@nexa-ui/angular";
import { ICONS } from "../../examples/app-data";
import { Play } from "../play.ng";

@Component({
  selector: "play-bottom-navigation",
  imports: [...NEXA_BOTTOM_NAVIGATION],
  template: `
    <nav
      nexaBottomNavigation
      aria-label="Main"
      position="static"
      value="home"
      [variant]="args().variant"
      [size]="args().size"
      [showLabels]="args().showLabels"
      [indicator]="args().indicator"
      [floating]="args().floating"
      [bordered]="args().bordered"
    >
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
        <button nexaBottomNavigationItem value="mail">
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
      <li>
        <button nexaBottomNavigationItem value="me">
          <svg
            nexaBottomNavigationIcon
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path [attr.d]="icons.person" />
          </svg>
          Me
        </button>
      </li>
    </nav>
  `,
})
export default class PlayBottomNavigation extends Play {
  readonly icons = ICONS;
}
