import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarLayout,
  SidebarMain,
  SidebarTrigger,
} from "@nexa-ui/react";
import { useState, useSyncExternalStore } from "react";

const KEY = "my-app-sidebar";
const never = () => () => {};
const readSaved = () => localStorage.getItem(KEY) === "collapsed";

export default function Remember() {
  // A server has no localStorage, so there it starts open.
  const saved = useSyncExternalStore(never, readSaved, () => false);
  const [chosen, setChosen] = useState<boolean>();
  return (
    <SidebarLayout
      style={{ minHeight: 0, height: 200 }}
      narrowBelow={0}
      shortcut={null}
      collapsed={chosen ?? saved}
      onCollapsedChange={(next) => {
        setChosen(next);
        localStorage.setItem(KEY, next ? "collapsed" : "open");
      }}
    >
      <Sidebar collapsible="hidden" variant="floating">
        <SidebarContent aria-label="Main">
          <SidebarGroup>
            <SidebarItem href="#home" active>
              Home
            </SidebarItem>
            <SidebarItem href="#about">About</SidebarItem>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarMain style={{ padding: 12 }}>
        <SidebarTrigger />
        <p>Close it and reload the page.</p>
      </SidebarMain>
    </SidebarLayout>
  );
}
