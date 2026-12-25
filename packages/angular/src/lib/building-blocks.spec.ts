import { Component, type Type, signal } from "@angular/core";
import { type ComponentFixture, TestBed } from "@angular/core/testing";
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import {
  filterRows,
  type CascadeOption,
  type DataTableColumn,
  type DataTableState,
  type NotificationItem,
  type SortableMove,
} from "@nexa-ui/core";
import { NEXA_BOTTOM_NAVIGATION } from "./bottom-navigation/bottom-navigation";
import { NexaButton } from "./button/button";
import { NexaCascadingSelect } from "./cascading-select/cascading-select";
import { NEXA_CHOICE_CARDS } from "./choice-cards/choice-cards";
import { NEXA_CONFIRM_DIALOG } from "./confirm-dialog/confirm-dialog";
import { NEXA_DIALOG } from "./dialog/dialog";
import { NexaFilterBar } from "./filter-bar/filter-bar";
import { NexaInput } from "./input/input";
import { NEXA_INPUT_GROUP } from "./input-group/input-group";
import { NEXA_LAYOUT } from "./layout/layout";
import { NEXA_MEGA_MENU } from "./mega-menu/mega-menu";
import { NexaNotificationsButton, NexaNotificationsPanel } from "./notifications-panel/notifications-panel";
import { NEXA_PAGE_HEADER } from "./page-header/page-header";
import { NexaPhoneInput, phoneValidator } from "./phone-input/phone-input";
import { NexaSelect } from "./select/select";
import { NexaSortableList } from "./sortable-list/sortable-list";
import { NEXA_SPLITTER } from "./splitter/splitter";
import { NexaTagsInput } from "./tags-input/tags-input";
import { NEXA_TOGGLE_GROUP } from "./toggle-group/toggle-group";
import { NEXA_TOOLBAR } from "./toolbar/toolbar";

let fixture: ComponentFixture<unknown>;
function show<T>(type: Type<T>, inputs: Record<string, unknown> = {}): T {
  fixture = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  document.body.appendChild(fixture.nativeElement as HTMLElement);
  fixture.detectChanges();
  return fixture.componentInstance as T;
}
const update = () => fixture.detectChanges();
const settle = async () => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    update();
  }
};
const all = <E extends HTMLElement = HTMLElement>(selector: string) =>
  Array.from(document.querySelectorAll<E>(selector));
const one = <E extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
const words = (element: Element | null | undefined) => element?.textContent.replace(/\s+/g, " ").trim();
/** Finds by its accessible name, or by its text. */
function button(name: string): HTMLButtonElement {
  const found = all<HTMLButtonElement>("button").find(
    (element) => (element.getAttribute("aria-label") ?? words(element)) === name,
  );
  if (!found) throw new Error(`No button "${name}" in: ${all("button").map(words).join(" | ")}`);
  return found;
}
const click = (element: HTMLElement) => {
  element.click();
  update();
};
const key = (target: Element, name: string) => {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true }));
  update();
};
const type = (field: HTMLInputElement, value: string) => {
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
  update();
};

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(() => {
  fixture.destroy();
  (fixture.nativeElement as HTMLElement).remove();
});

interface Row {
  id: string;
  name: string;
  status: string;
}
const ROWS: Row[] = [
  { id: "1", name: "Ada", status: "open" },
  { id: "2", name: "Bob", status: "paid" },
];
const COLUMNS: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", filter: "text" },
  { id: "status", header: "Status", filter: "select" },
];

describe("NexaFilterBar", () => {
  @Component({
    imports: [NexaFilterBar],
    template: `<nexa-filter-bar
      [columns]="columns"
      [data]="rows"
      [views]="views"
      [count]="left().length"
      [(state)]="state"
    />`,
  })
  class Demo {
    columns = COLUMNS;
    rows = ROWS;
    views = [{ value: "open", label: "Open only", filters: { status: ["open"] } }];
    state = signal<Partial<DataTableState>>({});
    left = () => filterRows(ROWS, COLUMNS, this.state());
  }
  it("adds a filter from the menu, opens it and shows its value", async () => {
    const demo = show(Demo);
    click(button("Filter"));
    click(all('[role="menuitem"]').find((item) => words(item) === "Status")!);
    await settle();
    const panel = one('[role="dialog"]');
    expect(panel.contains(document.activeElement)).toBe(true);
    click(panel.querySelector<HTMLInputElement>("input[type=checkbox]")!);
    expect(demo.left().map((row) => row.name)).toEqual(["Ada"]);
    key(document.activeElement!, "Escape");
    await settle();
    expect(one('[role="dialog"]')).toBeNull();
    expect(words(one(".nexa-filter-bar__edit"))).toMatch(/^Status: open/);
    click(button("Remove filter Status"));
    expect(demo.left()).toHaveLength(2);
    await settle();
    expect(document.activeElement).toBe(button("Filter"));
  });
  it("forgets a filter that stays empty, and gives the focus back", async () => {
    show(Demo);
    click(button("Filter"));
    click(all('[role="menuitem"]')[0]!);
    await settle();
    key(document.activeElement!, "Escape");
    await settle();
    expect(all(".nexa-filter-bar__edit")).toHaveLength(0);
    expect(document.activeElement).toBe(button("Filter"));
  });
  it("searches, clears and has views", () => {
    const demo = show(Demo);
    type(one<HTMLInputElement>("input[type=search]"), "bo");
    expect(demo.left().map((row) => row.name)).toEqual(["Bob"]);
    click(button("Clear filters"));
    expect(demo.left()).toHaveLength(2);
    click(button("Open only"));
    expect(demo.left()).toHaveLength(1);
    expect(button("Open only").getAttribute("aria-pressed")).toBe("true");
  });
});

describe("NexaPhoneInput", () => {
  const field = () => one<HTMLInputElement>(".nexa-input__native");
  const code = () => words(one(".nexa-phone__code"));
  it("gives the international number, drops the 0 and complains after leaving", () => {
    const phone = show(NexaPhoneInput, { label: "Phone", defaultCountry: "NL" });
    field().dispatchEvent(new Event("focus"));
    type(field(), "06123");
    expect(one(".nexa-input__error")).toBeNull();
    field().dispatchEvent(new Event("blur"));
    update();
    expect(words(one(".nexa-input__error"))).toBe("This number is too short.");
    type(field(), "0612345678");
    expect(phone.value()).toBe("+31612345678");
    field().dispatchEvent(new Event("blur"));
    update();
    expect(field().value).toBe("6 12 34 56 78");
    expect(one(".nexa-input__error")).toBeNull();
  });
  it("follows a value from outside and a typed code", () => {
    show(NexaPhoneInput, { value: "+31612345678" });
    expect(code()).toBe("+31");
    fixture.componentRef.setInput("value", "+447911123456");
    update();
    expect(code()).toBe("+44");
    expect(field().value).toBe("7911 123456");
    type(field(), "+32");
    expect(code()).toBe("+32");
  });
  it("chooses a country with the keyboard", async () => {
    const phone = show(NexaPhoneInput, { defaultCountry: "NL" });
    click(one(".nexa-phone__country"));
    await settle();
    const search = one<HTMLInputElement>(".nexa-phone__search");
    expect(document.activeElement).toBe(search);
    type(search, "belg");
    expect(all('[role="option"]')).toHaveLength(1);
    key(search, "Enter");
    await settle();
    expect(code()).toBe("+32");
    expect(document.activeElement).toBe(field());
    type(field(), "470123456");
    expect(phone.value()).toBe("+32470123456");
  });
  it("works in a form, with a validator", () => {
    @Component({
      imports: [NexaPhoneInput, ReactiveFormsModule],
      template: `<nexa-phone-input [formControl]="control" />`,
    })
    class Demo {
      control = new FormControl("+3161", phoneValidator);
    }
    const { control } = show(Demo);
    expect(control.errors).toEqual({ phone: "short" });
    type(field(), "612345678");
    expect(control.value).toBe("+31612345678");
    expect(control.valid).toBe(true);
  });
});

describe("NexaSortableList", () => {
  const items = ["One", "Two", "Three"].map((label) => ({ value: label, label }));
  const order = () => all("[data-sortable-item]").map((item) => item.dataset["sortableItem"]);
  it("moves with the keyboard, and Escape puts it back", async () => {
    const list = show(NexaSortableList, { items, ariaLabel: "Steps" });
    const moves: SortableMove[] = [];
    list.itemMove.subscribe((move) => moves.push(move));
    button("Move One").focus();
    key(button("Move One"), " ");
    key(button("Move One"), "ArrowDown");
    await settle();
    expect(order()).toEqual(["Two", "One", "Three"]);
    expect(document.activeElement).toBe(button("Move One"));
    key(document.activeElement!, "Escape");
    expect(order()).toEqual(["One", "Two", "Three"]);
    key(button("Move One"), " ");
    key(button("Move One"), "End");
    key(button("Move One"), " ");
    expect(moves).toEqual([{ value: "One", from: 0, to: 2 }]);
    expect(list.items().map((item) => item.value)).toEqual(["Two", "Three", "One"]);
  });
  it("has arrows and a remove button", async () => {
    show(NexaSortableList, { items, moveButtons: true, removable: true, numbered: true });
    expect(one("ol")).not.toBeNull();
    click(button("Move One down"));
    await settle();
    expect(order()).toEqual(["Two", "One", "Three"]);
    expect(document.activeElement).toBe(button("Move One down"));
    click(button("Remove Two"));
    expect(order()).toEqual(["One", "Three"]);
    expect(document.activeElement).toBe(button("Remove One"));
  });
});

it("NexaSplitter moves, closes, opens and resets", () => {
  @Component({
    imports: [NEXA_SPLITTER],
    template: `<nexa-splitter [(sizes)]="sizes">
      <nexa-splitter-panel label="Files" defaultSize="30" min="20" collapsible><p>A</p></nexa-splitter-panel>
      <nexa-splitter-panel><p>B</p></nexa-splitter-panel>
    </nexa-splitter>`,
  })
  class Demo {
    sizes = signal<readonly number[]>([]);
  }
  const demo = show(Demo);
  const line = one('[role="separator"]');
  const now = () => line.getAttribute("aria-valuenow");
  expect(all(".nexa-splitter > .nexa-splitter__panels > .nexa-splitter__panel").map(words)).toEqual([
    "A",
    "B",
  ]);
  expect(line.getAttribute("aria-label")).toBe("Resize Files");
  expect(now()).toBe("30");
  key(line, "ArrowRight");
  expect(demo.sizes()).toEqual([35, 65]);
  key(line, "Enter");
  expect(now()).toBe("0");
  key(line, "Enter");
  expect(now()).toBe("35");
  line.dispatchEvent(new Event("dblclick"));
  update();
  expect(now()).toBe("30");
});

describe("NexaCascadingSelect", () => {
  const options: CascadeOption[] = [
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
  const field = () => one(".nexa-select__trigger");
  const item = (name: string) => all('[role="treeitem"]').find((element) => words(element) === name)!;
  it("goes through the steps with the keyboard", async () => {
    const select = show(NexaCascadingSelect, { label: "Place", options, name: "place" });
    field().focus();
    key(field(), "ArrowDown");
    key(field(), "ArrowRight");
    key(field(), "ArrowDown");
    expect(words(document.getElementById(field().getAttribute("aria-activedescendant")!))).toBe("Rotterdam");
    key(field(), "Enter");
    await settle();
    expect(select.value()).toEqual(["nl", "rtm"]);
    expect(words(field())).toBe("Netherlands / Rotterdam");
    expect(one('[role="tree"]')).toBeNull();
    expect(all("input[name=place]")).toHaveLength(2);
  });
  it("loads a step once, and searches", async () => {
    const loadChildren = vi.fn(() => Promise.resolve([{ value: "gnt", label: "Ghent" }]));
    const select = show(NexaCascadingSelect, { options, loadChildren, searchable: true, ariaLabel: "Place" });
    click(field());
    expect(document.activeElement).toBe(one(".nexa-cascade__search"));
    click(item("Belgium"));
    expect(words(one(".nexa-cascade__status"))).toBe("Loading…");
    await settle();
    click(item("Ghent"));
    expect(select.value()).toEqual(["be", "gnt"]);
    click(field());
    type(one<HTMLInputElement>(".nexa-cascade__search"), "rott");
    key(one(".nexa-cascade__search"), "Enter");
    await settle();
    expect(select.value()).toEqual(["nl", "rtm"]);
    expect(document.activeElement).toBe(field());
    expect(loadChildren).toHaveBeenCalledTimes(1);
  });
});

it("NexaMegaMenu opens, moves through the links and closes", () => {
  @Component({
    imports: [NEXA_MEGA_MENU],
    template: `<ul>
      <li nexaMegaMenu label="Products" columns="2">
        <div nexaMegaMenuGroups>
          <nexa-mega-menu-group heading="Build">
            <li><a nexaMegaMenuLink href="#kit" description="60 parts">Kit</a></li>
            <li><a nexaMegaMenuLink href="#icons">Icons</a></li>
          </nexa-mega-menu-group>
        </div>
        <div nexaMegaMenuFooter>More</div>
      </li>
      <li><a href="#about">About</a></li>
    </ul>`,
  })
  class Demo {}
  show(Demo);
  const trigger = button("Products");
  expect(all(".nexa-mega-menu__panel")).toHaveLength(0);
  click(trigger);
  expect(words(one(".nexa-mega-menu__panel > .nexa-mega-menu__footer"))).toBe("More");
  trigger.focus();
  key(trigger, "ArrowDown");
  expect(document.activeElement?.getAttribute("href")).toBe("#kit");
  key(document.activeElement!, "ArrowDown");
  expect(document.activeElement?.getAttribute("href")).toBe("#icons");
  key(document.activeElement!, "Escape");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(trigger);
});

describe("notifications", () => {
  const items: NotificationItem[] = [
    { value: "1", title: "Ann replied", date: "2026-12-24T09:00", person: "Ann Lee" },
    { value: "2", title: "Backup done", date: "2026-12-23T09:00", read: true, color: "success" },
    {
      value: "3",
      title: "Join us",
      date: "2026-12-01T09:00",
      actions: [{ value: "yes", label: "Accept", primary: true }],
    },
  ];
  it("groups, reads, filters and removes", () => {
    const panel = show(NexaNotificationsPanel, { items, today: "2026-12-24", pressable: true });
    const opened: string[] = [];
    panel.opened.subscribe((item) => opened.push(item.value));
    expect(all(".nexa-notifications__day-title").map(words)).toEqual(["Today", "Yesterday", "Earlier"]);
    click(button("New: Ann replied"));
    expect(opened).toEqual(["1"]);
    click(all<HTMLButtonElement>(".nexa-notifications__tab")[1]!);
    expect(all(".nexa-notification")).toHaveLength(1);
    click(button("Accept"));
    expect(words(one("nexa-empty-state"))).toBe("You have read everything");
    click(button("All"));
    click(button("Remove: Backup done"));
    expect(panel.items()).toHaveLength(2);
  });
  it("the bell opens the panel", async () => {
    const bell = show(NexaNotificationsButton, { items });
    click(button("Notifications, 2 unread"));
    await settle();
    click(button("Mark all as read"));
    expect(bell.items().every((item) => item.read)).toBe(true);
    expect(button("Notifications")).toBeTruthy();
  });
});

it("NexaToolbar is one Tab stop, and a dialog in it is not a part of it", () => {
  @Component({
    imports: [NEXA_TOOLBAR, NEXA_TOGGLE_GROUP, NexaButton, NEXA_DIALOG],
    template: `<nexa-toolbar aria-label="Text">
      <nexa-toggle-group aria-label="Style" selection="multiple">
        <button nexaToggleItem value="b">Bold</button>
        <button nexaToggleItem value="i">Italic</button>
      </nexa-toggle-group>
      <nexa-toolbar-separator />
      <button nexaButton>Insert</button>
      <nexa-dialog ariaLabel="Hello"><button nexaButton>Save</button></nexa-dialog>
    </nexa-toolbar>`,
  })
  class Demo {}
  show(Demo);
  expect(button("Bold").tabIndex).toBe(0);
  expect(button("Insert").tabIndex).toBe(-1);
  button("Bold").focus();
  key(document.activeElement!, "ArrowRight");
  key(document.activeElement!, "ArrowRight");
  expect(document.activeElement).toBe(button("Insert"));
  expect(button("Insert").className).toContain("nexa-button--ghost");
  const dialog = fixture.debugElement.query((node) => node.name === "nexa-dialog");
  (dialog.componentInstance as { open: { set(open: boolean): void } }).open.set(true);
  update();
  expect(button("Save").className).toContain("nexa-button--primary");
});

describe("NexaChoiceCards", () => {
  @Component({
    imports: [NEXA_CHOICE_CARDS, ReactiveFormsModule],
    template: `<nexa-choice-cards label="Plan" [multiple]="multiple()" [max]="2" [formControl]="control">
      @for (one of ["a", "b", "c"]; track one) {
        <nexa-choice-card [value]="one" [cardTitle]="one"><b nexaChoiceCardEnd>€ 9</b></nexa-choice-card>
      }
    </nexa-choice-cards>`,
  })
  class Demo {
    multiple = signal(false);
    control = new FormControl<unknown>("a");
  }
  const box = (value: string) => one<HTMLInputElement>(`input[value="${value}"]`);
  it("chooses one", () => {
    const demo = show(Demo);
    expect(box("a").checked).toBe(true);
    click(box("b"));
    expect(demo.control.value).toBe("b");
    expect(box("a").checked).toBe(false);
    demo.control.disable();
    update();
    expect(box("a").disabled).toBe(true);
  });
  it("chooses more, up to a number", () => {
    const cards = show(Demo);
    cards.multiple.set(true);
    cards.control.setValue(["a"]);
    update();
    click(box("b"));
    expect(cards.control.value).toEqual(["a", "b"]);
    expect(box("c").disabled).toBe(true);
  });
});

it("NexaConfirmDialog waits for the word, and for the server", async () => {
  let finish: (result: string | void) => void = () => {};
  const action = vi.fn(() => new Promise<string | void>((resolve) => (finish = resolve)));
  @Component({
    imports: [NEXA_CONFIRM_DIALOG, NexaButton],
    template: `<button nexaButton [nexaConfirmDialogTrigger]="dialog">Delete</button>
      <nexa-confirm-dialog #dialog phrase="acme" [labels]="{ confirm: 'Delete it' }" [action]="action" />`,
  })
  class Demo {
    action = action;
  }
  show(Demo);
  click(button("Delete"));
  await settle();
  const field = one<HTMLInputElement>('[role="alertdialog"] input');
  expect(document.activeElement).toBe(field);
  expect(button("Delete it").disabled).toBe(true);
  type(field, "acme");
  click(button("Delete it"));
  expect(action).toHaveBeenCalledTimes(1);
  // It can't be closed while it works.
  key(field, "Escape");
  expect(one('[role="alertdialog"]')).not.toBeNull();
  finish("Still in use");
  await settle();
  expect(words(one('[role="alert"]'))).toBe("Still in use");
  click(button("Delete it"));
  finish();
  await settle();
  expect(one('[role="alertdialog"]')).toBeNull();
});

it("NexaInputGroup shares its label, texts and size", () => {
  @Component({
    imports: [NEXA_INPUT_GROUP, NexaInput, NexaSelect, NexaButton],
    template: `<nexa-input-group label="Price" helperText="Without tax" size="lg" disabled>
      <nexa-select ariaLabel="Currency" [options]="[{ value: 'eur', label: 'EUR' }]" value="eur" />
      <nexa-input />
      <span nexaInputGroupText>.00</span>
      <button nexaButton>Save</button>
    </nexa-input-group>`,
  })
  class Demo {}
  show(Demo);
  const field = one<HTMLInputElement>("input");
  expect(field.disabled).toBe(true);
  expect(one<HTMLLabelElement>("label").htmlFor).toBe(field.id);
  expect(words(document.getElementById(field.getAttribute("aria-describedby")!))).toBe("Without tax");
  expect(field.closest(".nexa-input")!.className).toContain("nexa-input--lg");
  expect(one('[role="combobox"]').getAttribute("aria-disabled")).toBe("true");
  expect(button("Save").className).toContain("nexa-button--lg");
});

it("NexaTagsInput puts the tags below", async () => {
  const tags = show(NexaTagsInput, { value: ["css", "html"], tagsPosition: "below" });
  expect(one(".nexa-tags-input__tag").closest(".nexa-input__control")).toBeNull();
  click(button("Remove css"));
  await settle();
  expect(tags.value()).toEqual(["html"]);
  expect(document.activeElement).toBe(button("Remove html"));
});

it("NexaBottomNavigation, NexaPageHeader and the layout helpers", () => {
  @Component({
    imports: [NEXA_BOTTOM_NAVIGATION, NEXA_PAGE_HEADER, NEXA_LAYOUT],
    template: `
      <nexa-page-header pageTitle="Invoices" backLabel="Home" headingLevel="2" (back)="went = true">
        <span nexaPageHeaderMeta>By Ann</span>
      </nexa-page-header>
      <div nexaStack gap="lg" alignItems="end"><h3 nexaHeading lines="2">Title</h3></div>
      <div nexaGrid columns="2"><p nexaGridItem span="full">x</p></div>
      <nexa-highlight text="Paper" query="pa" />
      <nav nexaBottomNavigation aria-label="Main" [(value)]="place">
        <li><button nexaBottomNavigationItem value="home">Home</button></li>
        <li><a nexaBottomNavigationItem value="mail" [badge]="3" badgeLabel="3 new">Mail</a></li>
      </nav>
    `,
  })
  class Demo {
    place = signal<string | null>("home");
    went = false;
  }
  const demo = show(Demo);
  expect(words(one('[role="heading"][aria-level="2"]'))).toBe("Invoices");
  click(button("Home"));
  expect(demo.went).toBe(true);
  expect(words(one(".nexa-page-header__meta"))).toBe("By Ann");
  expect(one("h3").className).toContain("nexa-heading--lg");
  expect(one("[nexaStack]").className).toContain("nexa-align--end");
  expect(one("mark").textContent).toBe("Pa");
  expect(one("nexa-highlight").textContent).toBe("Paper");
  click(one("a[nexaBottomNavigationItem]"));
  expect(demo.place()).toBe("mail");
  expect(one("a[nexaBottomNavigationItem]").getAttribute("aria-current")).toBe("page");
});
