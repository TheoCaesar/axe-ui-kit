import { COMMAND_SIZES, type CommandItemInput } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Button } from "../button/button";
import { CommandMenu, CommandPalette, ShortcutKeys } from "./command-palette";

const PATHS = {
  file: "M14 3H6v18h12V7zM14 3v4h4",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  box: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  home: "M3 11l9-8 9 8M5 9.5V21h14V9.5",
  chart: "M3 3v18h18M8 17v-5M13 17V8M18 17v-8",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 1v2M12 21v2M1 12h2M21 12h2",
};
const items: CommandItemInput[] = [
  {
    value: "new",
    label: "New file",
    group: "File",
    icon: PATHS.file,
    shortcut: "mod+shift+n",
    keywords: ["create"],
  },
  {
    value: "invite",
    label: "Invite people",
    description: "Send a link by email",
    group: "File",
    icon: PATHS.users,
  },
  { value: "archive", label: "Archive", group: "File", icon: PATHS.box, disabled: true },
  { value: "home", label: "Go to home", group: "Pages", icon: PATHS.home, href: "#home" },
  { value: "sales", label: "Go to sales", group: "Pages", icon: PATHS.chart, href: "#sales" },
  {
    value: "theme",
    label: "Change theme",
    group: "Settings",
    icon: PATHS.sun,
    placeholder: "Which theme?",
    items: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "system", label: "Same as the computer" },
    ],
  },
];

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  args: { items, size: "md", loading: false, closeOnSelect: true },
  argTypes: { size: { control: "inline-radio", options: COMMAND_SIZES } },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [last, setLast] = useState("");
    return (
      <>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          Search <ShortcutKeys keys="mod+k" />
        </Button>
        <p>Last choice: {last || "none"}</p>
        <CommandPalette
          {...args}
          open={open}
          onOpenChange={setOpen}
          onSelect={(item) => setLast(item.label)}
        />
      </>
    );
  },
};

/** The same list without the dialog. */
export const InThePage: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <CommandMenu items={items} />
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 480 }}>
      {COMMAND_SIZES.map((size) => (
        <CommandMenu
          key={size}
          size={size}
          items={items.slice(0, 2)}
          labels={{ title: size }}
          footer={null}
        />
      ))}
    </div>
  ),
};

const cities = ["Amsterdam", "Berlin", "Lisbon", "London", "Madrid", "Paris", "Prague", "Rome", "Vienna"];

/** With `filter={false}` a server can do the searching. */
export const FromAServer: Story = {
  render: function Render() {
    const [query, setQuery] = useState("");
    const [found, setFound] = useState<{ query: string; names: string[] }>({ query: "", names: cities });
    useEffect(() => {
      const timer = setTimeout(() => {
        const names = cities.filter((name) => name.toLowerCase().includes(query.toLowerCase()));
        setFound({ query, names });
      }, 600);
      return () => clearTimeout(timer);
    }, [query]);
    return (
      <div style={{ maxWidth: 480 }}>
        <CommandMenu
          items={found.names.map((name) => ({ value: name, label: name }))}
          filter={false}
          query={query}
          onQueryChange={setQuery}
          loading={found.query !== query}
          labels={{ placeholder: "Search for a city…", title: "Cities" }}
        />
      </div>
    );
  },
};
