import { BottomNavigation, BottomNavigationItem } from "@nexa-ui/react";
import { ICONS } from "../app-data";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path d={path} />
  </svg>
);

export default function BottomNavigationScrollDemo() {
  return (
    <div style={{ height: 260, overflowY: "auto" }} tabIndex={0} role="region" aria-label="A small page">
      <p style={{ minHeight: 480 }}>Scroll down, and up again.</p>
      <BottomNavigation aria-label="Main" position="sticky" defaultValue="home" hideOnScroll>
        <BottomNavigationItem value="home" icon={icon(ICONS.home)}>
          Home
        </BottomNavigationItem>
        <BottomNavigationItem value="search" icon={icon(ICONS.search)}>
          Search
        </BottomNavigationItem>
        <BottomNavigationItem value="mail" icon={icon(ICONS.mail)} badge={3} badgeLabel="3 new">
          Mail
        </BottomNavigationItem>
      </BottomNavigation>
    </div>
  );
}
