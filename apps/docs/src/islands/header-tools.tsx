import {
  Button,
  Combobox,
  Dialog,
  DialogBody,
  DialogContent,
  DialogTitle,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
  Tooltip,
} from "@nexa-ui/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { NavSection } from "../lib/site";
import type { SearchEntry } from "../pages/search.json";
import { getFramework, onFrameworkChange, setFramework, type Framework } from "../runtime/framework";

const Icon = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const icons = {
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4",
  menu: "M4 7h16M4 12h16M4 17h16",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M5 5l1.4 1.4M17.6 17.6 19 19M2 12h2M20 12h2M5 19l1.4-1.4M17.6 6.4 19 5",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z",
};

const onServer = (): Framework => "react";
const FRAMEWORKS = [
  ["react", "React"],
  ["angular", "Angular"],
] as const;

/** React or Angular, for every example, code block and table on the site. */
export function FrameworkSwitch() {
  const framework = useSyncExternalStore(onFrameworkChange, getFramework, onServer);
  return (
    <div className="segmented" role="group" aria-label="Show the docs for">
      {FRAMEWORKS.map(([value, label]) => (
        <Button
          key={value}
          size="sm"
          variant="ghost"
          aria-pressed={framework === value}
          onClick={() => setFramework(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

function ThemeButton() {
  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.nexaTheme !== "dark";
    if (dark) root.dataset.nexaTheme = "dark";
    else delete root.dataset.nexaTheme;
    try {
      localStorage.setItem("nexa-docs-theme", dark ? "dark" : "light");
    } catch {
      // Private windows may refuse. The choice then lasts for this page.
    }
  };
  // Both icons are there and CSS shows one, as the server can't know the theme.
  return (
    <Tooltip content="Switch between light and dark" relationship="label">
      <Button iconOnly size="sm" variant="ghost" className="theme-button" onClick={toggle}>
        <Icon d={icons.moon} />
        <Icon d={icons.sun} />
      </Button>
    </Tooltip>
  );
}

function Search({ base }: { base: string }) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest?.(
        "input, textarea, [contenteditable], [role=combobox]",
      );
      if ((event.key === "k" && (event.ctrlKey || event.metaKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);
  useEffect(() => {
    if (!open || entries) return;
    fetch(`${base}search.json`)
      .then((response) => response.json())
      .then((list: SearchEntry[]) => setEntries(list))
      .catch(() => setFailed(true));
  }, [open, entries, base]);

  return (
    <>
      <Button size="sm" variant="secondary" className="search-button" onClick={() => setOpen(true)}>
        <Icon d={icons.search} />
        <span>Search</span>
        <kbd>Ctrl K</kbd>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent placement="top">
          <DialogTitle>Search the docs</DialogTitle>
          <DialogBody className="search">
            <Combobox
              aria-label="Search the docs"
              placeholder="A component, an option, a guide…"
              fullWidth
              size="lg"
              data-autofocus=""
              limit={30}
              openOnClick={false}
              options={entries ?? []}
              loading={open && !entries && !failed}
              emptyText={failed ? "The search could not be loaded." : "Nothing found. Try another word."}
              value={null}
              onValueChange={(href) => {
                if (!href) return;
                setOpen(false);
                location.href = href;
              }}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MobileMenu({ navigation, path }: { navigation: NavSection[]; path: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        iconOnly
        size="sm"
        variant="ghost"
        className="menu-button"
        aria-label="Open the menu"
        onClick={() => setOpen(true)}
      >
        <Icon d={icons.menu} />
      </Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent size="sm">
          <DrawerTitle>Menu</DrawerTitle>
          <DrawerBody className="sidebar sidebar--drawer">
            <FrameworkSwitch />
            {navigation.map((section) => (
              <section key={section.title}>
                <h2>{section.title}</h2>
                <ul>
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} aria-current={link.href === path ? "page" : undefined}>
                        {link.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export interface HeaderToolsProps {
  navigation: NavSection[];
  path: string;
  base: string;
  github: string;
}
export function HeaderTools({ navigation, path, base, github }: HeaderToolsProps) {
  return (
    <div className="header__tools">
      <Search base={base} />
      <FrameworkSwitch />
      <ThemeButton />
      <a className="header__github" href={github}>
        GitHub
      </a>
      <MobileMenu navigation={navigation} path={path} />
    </div>
  );
}
