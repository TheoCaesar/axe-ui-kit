import { filterRows, type DataTableColumn, type DataTableState, type NotificationItem } from "@nexa-ui/core";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  BottomNavigation,
  BottomNavigationItem,
  Button,
  CascadingSelect,
  ChoiceCard,
  ChoiceCards,
  ConfirmDialog,
  Dialog,
  DialogContent,
  FilterBar,
  Grid,
  Heading,
  Highlight,
  Input,
  InputGroup,
  InputGroupText,
  MegaMenu,
  MegaMenuGroup,
  MegaMenuGroups,
  MegaMenuLink,
  NotificationsButton,
  NotificationsPanel,
  PageHeader,
  PhoneInput,
  Select,
  SortableList,
  Splitter,
  SplitterPanel,
  Stack,
  TagsInput,
  Text,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
} from "./index";

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);
const key = (target: Element, name: string, more = {}) => fireEvent.keyDown(target, { key: name, ...more });
const button = (name: string | RegExp) => screen.getByRole("button", { name });

interface Row {
  id: string;
  name: string;
  status: string;
}
const rows: Row[] = [
  { id: "1", name: "Ada", status: "open" },
  { id: "2", name: "Bob", status: "paid" },
];
const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "status", header: "Status", filter: "select" },
];

describe("FilterBar", () => {
  function Demo({ pinned }: { pinned?: string[] }) {
    const [state, setState] = useState<Partial<DataTableState>>({});
    const left = filterRows(rows, columns, state);
    return (
      <>
        <FilterBar
          columns={columns}
          data={rows}
          state={state}
          onStateChange={setState}
          pinned={pinned}
          count={left.length}
          views={[
            { value: "all", label: "All" },
            { value: "open", label: "Open only", filters: { status: ["open"] } },
          ]}
        />
        <ul>
          {left.map((row) => (
            <li key={row.id}>{row.name}</li>
          ))}
        </ul>
      </>
    );
  }
  const names = () => screen.queryAllByRole("listitem").map((item) => item.textContent);

  it("adds a filter from the menu, opens it and shows its value", async () => {
    render(<Demo />);
    fireEvent.click(button("Filter"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Status" }));
    const panel = await screen.findByRole("dialog");
    expect(panel.contains(document.activeElement)).toBe(true);
    fireEvent.click(within(panel).getByRole("checkbox", { name: "open" }));
    expect(names()).toEqual(["Ada"]);
    expect(button(/^Status: open/)).toBeTruthy();
    key(document.activeElement!, "Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(button("Remove filter Status"));
    expect(names()).toEqual(["Ada", "Bob"]);
    expect(screen.queryByRole("button", { name: /^Status/ })).toBeNull();
  });
  it("forgets a filter that stays empty, and gives the focus back", async () => {
    render(<Demo />);
    fireEvent.click(button("Filter"));
    fireEvent.click(screen.getByRole("menuitem", { name: "Name" }));
    await screen.findByRole("dialog");
    key(document.activeElement!, "Escape");
    expect(screen.queryByRole("button", { name: "Name" })).toBeNull();
    expect(document.activeElement).toBe(button("Filter"));
  });
  it("searches, clears and switches views", () => {
    render(<Demo pinned={["status"]} />);
    expect(button("Status")).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "bo" } });
    expect(names()).toEqual(["Bob"]);
    expect(button("All").getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button("Clear filters"));
    expect(names()).toHaveLength(2);
    fireEvent.click(button("Open only"));
    expect(names()).toEqual(["Ada"]);
    expect(button("Open only").getAttribute("aria-pressed")).toBe("true");
  });
});

describe("PhoneInput", () => {
  const type = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
  const field = () => screen.getByRole<HTMLInputElement>("textbox");

  it("gives the international number, and drops the 0 on leaving", () => {
    const onValueChange = vi.fn();
    render(<PhoneInput label="Phone" defaultCountry="NL" onValueChange={onValueChange} />);
    type("0612345678");
    expect(field().value).toBe("06 12 34 56 78");
    expect(onValueChange).toHaveBeenLastCalledWith("+31612345678", null);
    fireEvent.blur(field());
    expect(field().value).toBe("6 12 34 56 78");
  });
  it("follows a typed code and a value from outside", () => {
    const { rerender } = render(<PhoneInput label="Phone" value="+31612345678" />);
    expect(button(/Netherlands \+31/)).toBeTruthy();
    rerender(<PhoneInput label="Phone" value="+447911123456" />);
    expect(button(/United Kingdom \+44/)).toBeTruthy();
    expect(field().value).toBe("7911 123456");
    cleanup();
    render(<PhoneInput label="Phone" defaultCountry="NL" />);
    type("+32");
    expect(button(/Belgium \+32/)).toBeTruthy();
    expect(field().value).toBe("");
  });
  it("only complains after leaving", () => {
    render(<PhoneInput label="Phone" defaultCountry="NL" />);
    fireEvent.focus(field());
    type("06123");
    expect(screen.queryByText("This number is too short.")).toBeNull();
    fireEvent.blur(field());
    expect(screen.getByText("This number is too short.")).toBeTruthy();
    expect(field().getAttribute("aria-invalid")).toBe("true");
  });
  it("chooses a country with the keyboard", () => {
    const onCountryChange = vi.fn();
    render(<PhoneInput label="Phone" defaultCountry="NL" name="phone" onCountryChange={onCountryChange} />);
    fireEvent.click(button(/Netherlands/));
    const search = screen.getByRole("combobox");
    expect(document.activeElement).toBe(search);
    fireEvent.change(search, { target: { value: "belg" } });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    key(search, "Enter");
    expect(onCountryChange).toHaveBeenCalledWith("BE");
    expect(document.activeElement).toBe(field());
    type("470123456");
    expect(document.querySelector<HTMLInputElement>("input[name=phone]")!.value).toBe("+32470123456");
  });
});

describe("SortableList", () => {
  const items = ["One", "Two", "Three"].map((label) => ({ value: label, label }));
  const order = () => screen.getAllByRole("listitem").map((item) => item.dataset.sortableItem);

  it("moves with the keyboard, and Escape puts it back", () => {
    const onMove = vi.fn();
    render(<SortableList aria-label="Steps" defaultItems={items} onMove={onMove} />);
    const handle = button("Move One");
    handle.focus();
    key(handle, " ");
    key(document.activeElement!, "ArrowDown");
    expect(order()).toEqual(["Two", "One", "Three"]);
    expect(onMove).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button("Move One"));
    key(document.activeElement!, "Escape");
    expect(order()).toEqual(["One", "Two", "Three"]);
    key(document.activeElement!, " ");
    key(document.activeElement!, "End");
    key(document.activeElement!, " ");
    expect(order()).toEqual(["Two", "Three", "One"]);
    expect(onMove).toHaveBeenCalledWith({ value: "One", from: 0, to: 2 });
    expect(screen.getByRole("status").textContent).toBe("Dropped One, position 3 of 3.");
  });
  it("has arrows and a remove button", () => {
    const onItemsChange = vi.fn();
    render(<SortableList defaultItems={items} moveButtons removable onItemsChange={onItemsChange} />);
    fireEvent.click(button("Move One up"));
    expect(onItemsChange).not.toHaveBeenCalled();
    fireEvent.click(button("Move One down"));
    expect(order()).toEqual(["Two", "One", "Three"]);
    fireEvent.click(button("Remove Two"));
    expect(order()).toEqual(["One", "Three"]);
    expect(document.activeElement).toBe(button("Remove One"));
  });
  it("without a handle the row itself is used, and a locked list stays", () => {
    const { rerender } = render(<SortableList items={items} handle="none" />);
    expect(screen.getAllByRole("listitem")[0]!.tabIndex).toBe(0);
    rerender(<SortableList items={items} disabled />);
    expect((button("Move One") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("Splitter", () => {
  it("moves, closes, opens and resets with the keyboard", () => {
    const onResizeEnd = vi.fn();
    render(
      <Splitter onResizeEnd={onResizeEnd}>
        <SplitterPanel label="Files" defaultSize={30} min={20} collapsible>
          A
        </SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
      </Splitter>,
    );
    const line = screen.getByRole("separator", { name: "Resize Files" });
    const now = () => line.getAttribute("aria-valuenow");
    expect(now()).toBe("30");
    expect(document.getElementById(line.getAttribute("aria-controls")!)!.textContent).toBe("A");
    key(line, "ArrowRight");
    expect(now()).toBe("35");
    key(line, "Home");
    expect(now()).toBe("20");
    key(line, "Enter");
    expect(now()).toBe("0");
    key(line, "Enter");
    expect(now()).toBe("20");
    fireEvent.doubleClick(line);
    expect(now()).toBe("30");
    expect(onResizeEnd).toHaveBeenLastCalledWith([30, 70]);
  });
  it("is controlled when you want", () => {
    const onSizesChange = vi.fn();
    render(
      <Splitter sizes={[50, 50]} onSizesChange={onSizesChange}>
        <SplitterPanel>A</SplitterPanel>
        <SplitterPanel>B</SplitterPanel>
      </Splitter>,
    );
    key(screen.getByRole("separator"), "ArrowLeft");
    expect(onSizesChange).toHaveBeenCalledWith([45, 55]);
    expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("50");
  });
});

describe("CascadingSelect", () => {
  const options = [
    {
      value: "nl",
      label: "Netherlands",
      children: [
        { value: "utr", label: "Utrecht" },
        { value: "rtm", label: "Rotterdam" },
      ],
    },
    { value: "be", label: "Belgium", hasChildren: true },
  ];
  const active = (field: HTMLElement) =>
    document.getElementById(field.getAttribute("aria-activedescendant") ?? "")?.textContent;

  it("goes through the steps with the keyboard", () => {
    const onValueChange = vi.fn();
    render(<CascadingSelect label="Place" options={options} name="place" onValueChange={onValueChange} />);
    const field = screen.getByRole("combobox", { name: "Place" });
    key(field, "ArrowDown");
    expect(active(field)).toBe("Netherlands");
    key(field, "ArrowRight");
    key(field, "ArrowDown");
    expect(active(field)).toBe("Rotterdam");
    key(field, "Enter");
    expect(onValueChange.mock.calls[0]![0]).toEqual(["nl", "rtm"]);
    expect(field.textContent).toBe("Netherlands / Rotterdam");
    expect(screen.queryByRole("tree")).toBeNull();
    expect(document.querySelectorAll("input[name=place]")).toHaveLength(2);
  });
  it("loads a step once, with the mouse", async () => {
    const loadChildren = vi.fn(() => Promise.resolve([{ value: "gnt", label: "Ghent" }]));
    render(<CascadingSelect aria-label="Place" options={options} loadChildren={loadChildren} />);
    const field = screen.getByRole("combobox");
    fireEvent.click(field);
    fireEvent.click(screen.getByRole("treeitem", { name: "Belgium" }));
    expect(screen.getByText("Loading…")).toBeTruthy();
    fireEvent.click(await screen.findByRole("treeitem", { name: "Ghent" }));
    expect(field.textContent).toBe("Belgium / Ghent");
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });
  it("searches all steps at once", () => {
    render(<CascadingSelect aria-label="Place" options={options} searchable lastOnly />);
    fireEvent.click(screen.getByRole("combobox"));
    const search = screen.getByRole("combobox", { name: "Search" });
    expect(document.activeElement).toBe(search);
    fireEvent.change(search, { target: { value: "rott" } });
    key(search, "Enter");
    expect(screen.getByRole("combobox").textContent).toBe("Rotterdam");
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });
});

describe("MegaMenu", () => {
  const menu = (
    <ul>
      <MegaMenu label="Products">
        <MegaMenuGroups>
          <MegaMenuGroup heading="Build">
            <MegaMenuLink href="#kit" description="60 parts">
              Kit
            </MegaMenuLink>
            <MegaMenuLink href="#icons">Icons</MegaMenuLink>
          </MegaMenuGroup>
        </MegaMenuGroups>
      </MegaMenu>
      <li>
        <a href="#about">About</a>
      </li>
    </ul>
  );
  it("opens, moves through the links and closes with Escape", () => {
    render(menu);
    const trigger = button("Products");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    trigger.focus();
    key(trigger, "ArrowDown");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /Kit/ }));
    key(document.activeElement!, "ArrowDown");
    expect(document.activeElement!.textContent).toBe("Icons");
    key(document.activeElement!, "Escape");
    expect(screen.queryByRole("link", { name: /Kit/ })).toBeNull();
    expect(document.activeElement).toBe(trigger);
    key(trigger, "ArrowRight");
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "About" }));
  });
  it("closes after a link", () => {
    render(menu);
    fireEvent.click(button("Products"));
    fireEvent.click(screen.getByRole("link", { name: /Kit/ }));
    expect(button("Products").getAttribute("aria-expanded")).toBe("false");
  });
});

describe("Notifications", () => {
  const items: NotificationItem[] = [
    { value: "1", title: "Ann replied", date: "2026-12-24T09:00", person: "Ann Lee" },
    { value: "2", title: "Backup done", date: "2026-12-23T09:00", read: true, color: "success" },
    {
      value: "3",
      title: "Join us",
      date: "2026-12-01T09:00",
      category: "invites",
      actions: [{ value: "yes", label: "Accept", primary: true }],
    },
  ];
  it("groups, reads, filters and removes", () => {
    const onOpen = vi.fn();
    const onAction = vi.fn();
    render(
      <NotificationsPanel
        defaultItems={items}
        today="2026-12-24"
        onOpen={onOpen}
        onAction={onAction}
        tabs={[{ value: "invites", label: "Invites" }]}
      />,
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((one) => one.textContent)).toEqual([
      "Today",
      "Yesterday",
      "Earlier",
    ]);
    fireEvent.click(button("New: Ann replied"));
    expect(onOpen.mock.calls[0]![0].value).toBe("1");
    fireEvent.click(button(/^Unread/));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    fireEvent.click(button("Accept"));
    expect(onAction.mock.calls[0]![0].value).toBe("yes");
    expect(screen.getByText("You have read everything")).toBeTruthy();
    fireEvent.click(button("All"));
    fireEvent.click(button("Remove: Backup done"));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });
  it("the bell remembers what was read", () => {
    render(<NotificationsButton defaultItems={items} />);
    fireEvent.click(button("Notifications, 2 unread"));
    fireEvent.click(button("Mark all as read"));
    key(document.activeElement!, "Escape");
    expect(button("Notifications")).toBeTruthy();
  });
});

describe("Toolbar", () => {
  it("is one Tab stop, also with a ToggleGroup in it", () => {
    render(
      <Toolbar aria-label="Text">
        <ToggleGroup aria-label="Style" selection="multiple">
          <ToggleGroupItem value="b">Bold</ToggleGroupItem>
          <ToggleGroupItem value="i">Italic</ToggleGroupItem>
        </ToggleGroup>
        <Button>Insert</Button>
      </Toolbar>,
    );
    expect(button("Bold").tabIndex).toBe(0);
    expect(button("Insert").tabIndex).toBe(-1);
    button("Bold").focus();
    key(document.activeElement!, "ArrowRight");
    key(document.activeElement!, "ArrowRight");
    expect(document.activeElement).toBe(button("Insert"));
    expect(button("Insert").className).toContain("nexa-button--ghost");
  });
  it("a dialog in it is not a part of it", () => {
    render(
      <Toolbar aria-label="Text">
        <Dialog defaultOpen>
          <DialogContent aria-label="Hello">
            <Button>Save</Button>
          </DialogContent>
        </Dialog>
      </Toolbar>,
    );
    expect(button("Save").className).toContain("nexa-button--primary");
  });
});

describe("ChoiceCards", () => {
  it("chooses one", () => {
    const onValueChange = vi.fn();
    render(
      <ChoiceCards label="Plan" defaultValue="a" onValueChange={onValueChange}>
        <ChoiceCard value="a" title="Solo" description="For one" />
        <ChoiceCard value="b" title="Team" end="€ 29" />
      </ChoiceCards>,
    );
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
    fireEvent.click(screen.getByRole("radio", { name: "Team" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "Solo" }).checked).toBe(false);
  });
  it("chooses more, up to a number, and can be read-only", () => {
    const cards = ["a", "b", "c"].map((value) => <ChoiceCard key={value} value={value} title={value} />);
    render(
      <ChoiceCards label="Extras" multiple max={2} defaultValue={["a"]}>
        {cards}
      </ChoiceCards>,
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "b" }));
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "c" }).disabled).toBe(true);
    cleanup();
    render(
      <ChoiceCards label="Extras" readOnly defaultValue="a">
        {cards}
      </ChoiceCards>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "b" }));
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "a" }).checked).toBe(true);
  });
});

describe("ConfirmDialog", () => {
  it("waits for the word, and for the server", async () => {
    let finish: (result: string | void) => void = () => {};
    const onConfirm = vi.fn(() => new Promise<string | void>((resolve) => (finish = resolve)));
    render(
      <ConfirmDialog
        trigger={<Button>Delete</Button>}
        title="Delete it?"
        phrase="acme"
        onConfirm={onConfirm}
        labels={{ confirm: "Delete it" }}
      />,
    );
    fireEvent.click(button("Delete"));
    const field = screen.getByRole("textbox", { name: "Type acme to confirm" });
    expect(document.activeElement).toBe(field);
    expect((button("Delete it") as HTMLButtonElement).disabled).toBe(true);
    fireEvent.change(field, { target: { value: "acme" } });
    fireEvent.click(button("Delete it"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    // It can't be closed while it works.
    key(field, "Escape");
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await act(async () => finish("Still in use"));
    expect(screen.getByRole("alert").textContent).toBe("Still in use");
    fireEvent.click(button("Delete it"));
    await act(async () => finish());
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
  });
});

describe("InputGroup", () => {
  it("shares its label, texts and size", () => {
    render(
      <InputGroup label="Price" helperText="Without tax" size="lg" disabled>
        <Select aria-label="Currency" options={[{ value: "eur", label: "EUR" }]} defaultValue="eur" />
        <Input />
        <InputGroupText>.00</InputGroupText>
        <Button>Save</Button>
      </InputGroup>,
    );
    const field = screen.getByRole<HTMLInputElement>("textbox", { name: "Price" });
    expect(field.disabled).toBe(true);
    expect(document.getElementById(field.getAttribute("aria-describedby")!)!.textContent).toBe("Without tax");
    expect(field.closest(".nexa-input")!.className).toContain("nexa-input--lg");
    expect(screen.getByRole("combobox", { name: "Currency" }).getAttribute("aria-disabled")).toBe("true");
    expect(button("Save").className).toContain("nexa-button--lg");
  });
});

describe("the smaller ones", () => {
  it("TagsInput puts the tags below", () => {
    render(<TagsInput label="Skills" defaultValue={["css"]} tagsPosition="below" />);
    const tag = screen.getByText("css");
    expect(tag.closest(".nexa-input__control")).toBeNull();
    const field = screen.getByRole("textbox");
    fireEvent.change(field, { target: { value: "html" } });
    key(field, "Enter");
    expect(screen.getByText("html")).toBeTruthy();
    fireEvent.click(button("Remove css"));
    expect(document.activeElement).toBe(button("Remove html"));
  });
  it("BottomNavigation shows where you are", () => {
    const onValueChange = vi.fn();
    render(
      <BottomNavigation aria-label="Main" defaultValue="home" onValueChange={onValueChange}>
        <BottomNavigationItem value="home" icon="H">
          Home
        </BottomNavigationItem>
        <BottomNavigationItem value="mail" icon="M" badge={3} badgeLabel="3 new">
          Mail
        </BottomNavigationItem>
      </BottomNavigation>,
    );
    fireEvent.click(button(/Mail/));
    expect(onValueChange).toHaveBeenCalledWith("mail");
    expect(button(/Mail/).getAttribute("aria-current")).toBe("page");
    expect(button(/Home/).hasAttribute("aria-current")).toBe(false);
  });
  it("PageHeader and the layout helpers use the right elements", () => {
    render(
      <Stack as="section" gap="lg">
        <PageHeader title="Invoices" backLabel="Home" backHref="#" headingLevel={2} />
        <Heading level={3}>Title</Heading>
        <Text as="span" lines={2}>
          Hi
        </Text>
        <Grid columns={2} data-testid="grid" />
        <Highlight query="pa">Paper</Highlight>
      </Stack>,
    );
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Invoices");
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3 }).className).toContain("nexa-heading--lg");
    expect(document.querySelector("mark")!.textContent).toBe("Pa");
  });
  it("everything renders on a server", () => {
    const html = renderToString(
      <>
        <FilterBar columns={columns} data={rows} />
        <PhoneInput label="Phone" />
        <SortableList defaultItems={[{ value: "a", label: "A" }]} />
        <Splitter storageKey="x">
          <SplitterPanel>A</SplitterPanel>
          <SplitterPanel>B</SplitterPanel>
        </Splitter>
        <CascadingSelect options={[]} />
        <NotificationsPanel items={[]} />
        <ConfirmDialog />
        <Toolbar overflow="more">x</Toolbar>
      </>,
    );
    expect(html).toContain("nexa-splitter");
  });
});
