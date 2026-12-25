import {
  BOTTOM_NAVIGATION_INDICATORS,
  BOTTOM_NAVIGATION_LABEL_MODES,
  BOTTOM_NAVIGATION_SIZES,
  BOTTOM_NAVIGATION_VARIANTS,
} from "@nexa-ui/core";
import { BottomNavigation, BottomNavigationItem } from "@nexa-ui/react";
import { ICONS } from "../../examples/app-data";
import { bool, oneOf } from "../controls";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d={path} />
  </svg>
);
import type { PlaygroundSpec } from "../playground";

export default {
  controls: {
    variant: oneOf(BOTTOM_NAVIGATION_VARIANTS, "elevated"),
    size: oneOf(BOTTOM_NAVIGATION_SIZES, "md"),
    showLabels: oneOf(BOTTOM_NAVIGATION_LABEL_MODES, "always"),
    indicator: oneOf(BOTTOM_NAVIGATION_INDICATORS, "pill"),
    floating: bool(),
    bordered: bool(),
  },
  render: (props) => (
    <BottomNavigation aria-label="Main" position="static" defaultValue="home" {...props}>
      <BottomNavigationItem value="home" icon={icon(ICONS.home)}>
        Home
      </BottomNavigationItem>
      <BottomNavigationItem value="search" icon={icon(ICONS.search)}>
        Search
      </BottomNavigationItem>
      <BottomNavigationItem value="mail" icon={icon(ICONS.mail)}>
        Mail
      </BottomNavigationItem>
      <BottomNavigationItem value="me" icon={icon(ICONS.person)}>
        Me
      </BottomNavigationItem>
    </BottomNavigation>
  ),
  react: (a) => `<BottomNavigation aria-label="Main" value={place} onValueChange={setPlace}${a}>
  <BottomNavigationItem value="home" icon={<HomeIcon />}>
    Home
  </BottomNavigationItem>
  <BottomNavigationItem value="search" icon={<SearchIcon />}>
    Search
  </BottomNavigationItem>
</BottomNavigation>`,
  angular: (a) => `<nav nexaBottomNavigation aria-label="Main" [(value)]="place"${a}>
  <li>
    <button nexaBottomNavigationItem value="home"><svg nexaBottomNavigationIcon>…</svg>Home</button>
  </li>
  <li>
    <button nexaBottomNavigationItem value="search"><svg nexaBottomNavigationIcon>…</svg>Search</button>
  </li>
</nav>`,
} satisfies PlaygroundSpec;
