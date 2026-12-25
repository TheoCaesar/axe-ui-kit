import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FILTER_BAR_LABELS,
  PHONE_COUNTRIES,
  applyFilterView,
  cleanPhoneInput,
  countFitting,
  filterNotifications,
  filterRows,
  formatPhone,
  formatPhoneNational,
  getActiveFilterView,
  getCascadeColumns,
  getCascadeKeyAction,
  getCascadeText,
  getFilterBarItems,
  getFilterText,
  getGridColumns,
  getGroupedInputOptions,
  getHighlightParts,
  getInitialCascadePath,
  getInitialSplitterSizes,
  getNextChoices,
  getNotificationTabs,
  getPhoneCountries,
  getPhoneProblem,
  getSortableDraft,
  getSortableKeyTarget,
  getSplitterKeyMove,
  getSplitterLimits,
  groupNotifications,
  isChoiceDisabled,
  isValidPhone,
  markAllRead,
  matchesPhrase,
  moveItem,
  moveSplitter,
  moveSplitterByKey,
  parsePhone,
  readSplitterSizes,
  resolveDataTableState,
  runConfirm,
  searchCascade,
  searchPhoneCountries,
  settlePhone,
  toHeadingLevel,
  toPhoneValue,
  toggleSplitterPanel,
  type CascadeOption,
  type DataTableColumn,
  type NotificationItem,
} from "./index";

interface Row {
  name: string;
  status: string;
  amount: number;
  date: string;
}
const rows: Row[] = [
  { name: "Zoë", status: "open", amount: 10, date: "2026-12-01" },
  { name: "Adam", status: "paid", amount: 1200, date: "2026-12-10" },
  { name: "Bea", status: "late", amount: 50, date: "2026-12-24" },
];
const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", filter: "text" },
  {
    id: "status",
    header: "Status",
    filter: "select",
    filterOptions: [
      { value: "open", label: "Open" },
      { value: "paid", label: "Paid" },
      { value: "late", label: "Too late" },
    ],
  },
  { id: "amount", header: "Amount", filter: "number" },
  { id: "date", header: "Date", filter: "date" },
];
const names = (list: readonly Row[]) => list.map((row) => row.name).join(" ");

describe("filter bar", () => {
  it("shows pinned filters, those with a value and the one that was just added", () => {
    const state = { filters: { amount: { min: 10 }, name: " " } };
    const { shown, others } = getFilterBarItems(columns, state, { pinned: ["status"], added: "date" });
    expect(shown.map((one) => one.id)).toEqual(["status", "amount", "date"]);
    expect(others.map((one) => one.id)).toEqual(["name"]);
  });
  it("says what a filter does", () => {
    const [name, status, amount, date] = columns as [never, never, never, never];
    const options = { locale: "en-GB" };
    expect(getFilterText(name, " zo ", options)).toBe("zo");
    expect(getFilterText(status, ["open", "late"], options)).toContain("Too late");
    expect(getFilterText(amount, { min: 1000, max: "2000" }, options)).toBe("1,000 – 2,000");
    expect(getFilterText(amount, { min: 0 }, options)).toBe("from 0");
    expect(getFilterText(amount, { max: 5 }, options)).toBe("up to 5");
    expect(getFilterText(date, { min: "2026-12-01" }, options)).toBe("from 1 Dec 2026");
    expect(getFilterText(date, {}, options)).toBe("");
    expect(FILTER_BAR_LABELS.active("Status", "Open")).toBe("Status: Open");
  });
  it("filters a list without a table", () => {
    expect(names(filterRows(rows, columns, { search: "zoe" }))).toBe("Zoë");
    expect(names(filterRows(rows, columns, { filters: { status: ["open", "late"] } }))).toBe("Zoë Bea");
    expect(
      names(filterRows(rows, columns, { filters: { amount: { min: 20 }, date: { max: "2026-12-10" } } })),
    ).toBe("Adam");
    expect(filterRows(rows, columns, {})).toHaveLength(3);
  });
  it("knows which view is on, whatever the order", () => {
    const views = [
      { value: "all", label: "All" },
      { value: "todo", label: "To do", filters: { status: ["open", "late"] } },
    ];
    const state = resolveDataTableState({ page: 4 });
    expect(getActiveFilterView(views, state)).toBe("all");
    const next = applyFilterView(state, views[1]!);
    expect(next.page).toBe(1);
    expect(getActiveFilterView(views, { search: "", filters: { status: ["late", "open"], name: "" } })).toBe(
      "todo",
    );
    expect(getActiveFilterView(views, { search: "x", filters: {} })).toBeNull();
  });
});

describe("phone numbers", () => {
  it("makes one international number of whatever is typed", () => {
    expect(toPhoneValue(parsePhone("06 12345678", "NL"))).toBe("+31612345678");
    expect(toPhoneValue(parsePhone("+44 7911 123456", "NL"))).toBe("+447911123456");
    expect(toPhoneValue(parsePhone("0032 470 12 34 56", "NL"))).toBe("+32470123456");
    expect(toPhoneValue(parsePhone("1 (212) 555-0123", "US"))).toBe("+12125550123");
    expect(toPhoneValue(parsePhone("8 912 345 67 89", "RU"))).toBe("+79123456789");
    expect(toPhoneValue(parsePhone("06 30 123 4567", "HU"))).toBe("+36301234567");
    // In Italy the 0 is part of the number.
    expect(toPhoneValue(parsePhone("06 1234567", "IT"))).toBe("+39061234567");
    expect(toPhoneValue(parsePhone("0", "NL"))).toBe("");
  });
  it("finds the country of a shared code", () => {
    expect(parsePhone("+12125550123", "")).toEqual({ country: "US", national: "2125550123" });
    expect(parsePhone("+14165550123", "")).toEqual({ country: "CA", national: "4165550123" });
    expect(parsePhone("+12425550123", "")).toEqual({ country: "BS", national: "5550123" });
    expect(parsePhone("+77011234567", "").country).toBe("KZ");
    // Puerto Rico has two area codes, which stay in the number.
    expect(toPhoneValue(parsePhone("+19395550123", ""))).toBe("+19395550123");
    expect(settlePhone({ country: "US", national: "242" })).toEqual({ country: "BS", national: "" });
    expect(settlePhone({ country: "CA", national: "212" }).country).toBe("CA");
    expect(settlePhone({ country: "NL", national: "0612" }).national).toBe("0612");
    expect(toPhoneValue({ country: "NL", national: "+4" })).toBe("");
    // Somebody who chose Canada keeps it.
    expect(parsePhone("+12125550123", "CA").country).toBe("CA");
    expect(parsePhone("+999", "NL")).toEqual({ country: "NL", national: "" });
  });
  it("puts spaces where people expect them, also with a 0 in front", () => {
    expect(formatPhoneNational("612345678", "NL")).toBe("6 12 34 56 78");
    expect(formatPhoneNational("0612345678", "NL")).toBe("06 12 34 56 78");
    expect(formatPhoneNational("0", "NL")).toBe("0");
    expect(formatPhoneNational("2125550123", "US")).toBe("212 555 0123");
    expect(formatPhone("+12425550123")).toBe("+1242 555 0123");
    expect(formatPhone("+447911123456")).toBe("+44 7911 123456");
    expect(cleanPhoneInput("06-12 34 56 78 90 12", "NL")).toBe("0612345678");
    expect(cleanPhoneInput("+31 6", "NL")).toBe("+316");
    expect(cleanPhoneInput("0044 7911 123456", "NL")).toBe("+447911123456");
  });
  it("finds numbers that are too short or too long", () => {
    expect(getPhoneProblem("+3161234567")).toBe("short");
    expect(getPhoneProblem("+31612345678")).toBeNull();
    expect(getPhoneProblem("+316123456789")).toBe("long");
    expect(getPhoneProblem("")).toBeNull();
    expect(isValidPhone("")).toBe(false);
    expect(isValidPhone("+12425550123")).toBe(true);
    expect(isValidPhone("hello")).toBe(false);
  });
  it("searches countries by name, code and calling code", () => {
    const all = getPhoneCountries(undefined, "en", ["NL"]);
    expect(all).toHaveLength(PHONE_COUNTRIES.length);
    expect(all[0]!.value).toBe("NL");
    const find = (query: string) => searchPhoneCountries(all, query).map((one) => one.value);
    expect(find("+44")).toEqual(["GB"]);
    expect(find("curacao")).toEqual(["CW"]);
    expect(find("gb")).toContain("GB");
    expect(find("zzz")).toEqual([]);
  });
});

describe("sortable list", () => {
  const items = ["a", "b", "c", "d"].map((value) => ({ value, label: value }));
  it("moves things", () => {
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem([1, 2, 3], 2, 0)).toEqual([3, 1, 2]);
    expect(moveItem([1, 2, 3], 9, 0)).toEqual([1, 2, 3]);
    const drag = { value: "a", from: 0, to: 2, keyboard: true };
    expect(getSortableDraft(items, drag).map((one) => one.value)).toEqual(["b", "c", "a", "d"]);
    expect(getSortableDraft(items, { ...drag, value: "gone" })).toBe(items);
  });
  it("follows the arrow keys, in a list and in a grid", () => {
    expect(getSortableKeyTarget("ArrowDown", 3, 4)).toBe(3);
    expect(getSortableKeyTarget("ArrowUp", 3, 4)).toBe(2);
    expect(getSortableKeyTarget("End", 0, 4)).toBe(3);
    expect(getSortableKeyTarget("ArrowRight", 0, 4)).toBeNull();
    const grid = { layout: "grid", columns: 3 } as const;
    expect(getSortableKeyTarget("ArrowRight", 0, 4, grid)).toBe(1);
    expect(getSortableKeyTarget("ArrowRight", 1, 4, { ...grid, rtl: true })).toBe(0);
    expect(getSortableKeyTarget("ArrowDown", 0, 4, grid)).toBe(3);
    expect(getSortableKeyTarget("ArrowDown", 1, 4, grid)).toBe(1);
  });
});

describe("splitter", () => {
  const sum = (sizes: readonly number[]) => Math.round(sizes.reduce((a, b) => a + b, 0) * 100) / 100;
  const plain = getSplitterLimits([{}, {}, {}], 1000);
  it("divides the room", () => {
    expect(getInitialSplitterSizes([{ defaultSize: 20 }, {}, {}])).toEqual([20, 40, 40]);
    expect(sum(getInitialSplitterSizes([{ defaultSize: 80 }, { defaultSize: 80 }]))).toBe(100);
    expect(getSplitterLimits([{ min: "200px", max: 50 }], 1000)[0]).toEqual({
      min: 20,
      max: 50,
      collapsed: null,
    });
  });
  it("moves a line, and pushes the next panel when the first is small", () => {
    expect(moveSplitter([30, 30, 40], plain, 0, 10)).toEqual([40, 20, 40]);
    expect(moveSplitter([30, 30, 40], plain, 0, 30)).toEqual([60, 10, 30]);
    expect(moveSplitter([30, 30, 40], plain, 0, 500)).toEqual([80, 10, 10]);
    expect(moveSplitter([30, 30, 40], plain, 1, -30)).toEqual([20, 10, 70]);
    expect(moveSplitter([30, 30, 40], plain, 2, 10)).toEqual([30, 30, 40]);
  });
  it("never loses or invents room", () => {
    const limits = getSplitterLimits(
      [
        { min: 15, collapsible: true, collapsedSize: 4 },
        { min: 20, max: 60 },
        { collapsible: true, min: 20 },
      ],
      1000,
    );
    for (let index = 0; index < 2; index++)
      for (let delta = -100; delta <= 100; delta += 3) {
        const next = moveSplitter([30, 40, 30], limits, index, delta);
        expect(sum(next)).toBe(100);
        next.forEach((size, i) => {
          const { min, max, collapsed } = limits[i]!;
          expect(size <= max + 0.01 && (size >= min - 0.01 || size === collapsed)).toBe(true);
        });
      }
  });
  it("closes a panel that gets too small, and opens it again", () => {
    const limits = getSplitterLimits([{ min: 20, collapsible: true }, {}], 1000);
    expect(moveSplitter([30, 70], limits, 0, -15)).toEqual([20, 80]);
    expect(moveSplitter([30, 70], limits, 0, -22)).toEqual([0, 100]);
    expect(moveSplitter([0, 100], limits, 0, 5)).toEqual([0, 100]);
    expect(moveSplitter([0, 100], limits, 0, 12)).toEqual([20, 80]);
    expect(toggleSplitterPanel([30, 70], limits, 0, [30, 70])).toEqual([0, 100]);
    expect(toggleSplitterPanel([0, 100], limits, 0, [30, 70])).toEqual([30, 70]);
    expect(toggleSplitterPanel([50, 50], getSplitterLimits([{}, {}], 1000), 0, [30, 70])).toEqual([50, 50]);
    // With the keyboard only Enter closes; an arrow opens it in one step.
    expect(moveSplitterByKey([22, 78], limits, 0, -5)).toEqual([20, 80]);
    expect(moveSplitterByKey([22, 78], limits, 0, -100)).toEqual([20, 80]);
    expect(moveSplitterByKey([0, 100], limits, 0, 5)).toEqual([20, 80]);
  });
  it("knows its keys", () => {
    expect(getSplitterKeyMove({ key: "ArrowRight" })).toBe(5);
    expect(getSplitterKeyMove({ key: "ArrowRight" }, { rtl: true })).toBe(-5);
    expect(getSplitterKeyMove({ key: "ArrowRight", shiftKey: true })).toBe(1);
    expect(getSplitterKeyMove({ key: "ArrowUp" })).toBeNull();
    expect(getSplitterKeyMove({ key: "ArrowUp" }, { orientation: "vertical" })).toBe(-5);
    expect(getSplitterKeyMove({ key: "Enter" })).toBe("toggle");
  });
  describe("remembering", () => {
    afterEach(() => vi.unstubAllGlobals());
    it("only takes sizes that fit", () => {
      let saved = "[30,70]";
      vi.stubGlobal("localStorage", { getItem: () => saved });
      expect(readSplitterSizes("x", 2)).toEqual([30, 70]);
      expect(readSplitterSizes("x", 3)).toBeNull();
      expect(readSplitterSizes(undefined, 2)).toBeNull();
      saved = "[30,30]";
      expect(readSplitterSizes("x", 2)).toBeNull();
      saved = "oops";
      expect(readSplitterSizes("x", 2)).toBeNull();
    });
  });
});

describe("cascading select", () => {
  const options: CascadeOption[] = [
    {
      value: "nl",
      label: "Netherlands",
      keywords: ["Holland"],
      children: [
        { value: "utr", label: "Utrecht" },
        { value: "ams", label: "Amsterdam", disabled: true },
        { value: "rtm", label: "Rotterdam" },
      ],
    },
    { value: "be", label: "Belgium", hasChildren: true },
    { value: "lu", label: "Luxembourg" },
  ];
  it("has a column for every step", () => {
    expect(getCascadeColumns(options, ["nl"])).toHaveLength(2);
    expect(getCascadeColumns(options, ["nl", "utr"])).toHaveLength(2);
    expect(getCascadeColumns(options, ["lu"])).toHaveLength(1);
    expect(getCascadeColumns(options, ["be"], { '["be"]': "loading" })[1]!.status).toBe("loading");
    expect(
      getCascadeColumns(options, ["be"], { '["be"]': [{ value: "gnt", label: "Ghent" }] })[1]!.options,
    ).toHaveLength(1);
  });
  it("moves with the arrow keys", () => {
    const go = (key: string, active: string[], more = {}) => getCascadeKeyAction(key, options, active, more);
    expect(go("ArrowDown", ["nl", "utr"])).toEqual({ type: "move", path: ["nl", "rtm"] });
    expect(go("ArrowUp", ["nl"])).toEqual({ type: "move", path: ["lu"] });
    expect(go("ArrowRight", ["nl"])).toEqual({ type: "move", path: ["nl", "utr"] });
    expect(go("ArrowLeft", ["nl"], { rtl: true })).toEqual({ type: "move", path: ["nl", "utr"] });
    expect(go("ArrowLeft", ["nl", "utr"])).toEqual({ type: "move", path: ["nl"] });
    expect(go("ArrowLeft", ["nl"])).toBeNull();
    expect(go("ArrowRight", ["lu"])).toBeNull();
    expect(go("Escape", ["nl"])).toEqual({ type: "close" });
    expect(go(" ", ["nl"], { searching: true })).toBeNull();
  });
  it("shows the text, and starts at what is chosen", () => {
    expect(getCascadeText(options, ["nl", "utr"])).toBe("Netherlands / Utrecht");
    expect(getCascadeText(options, ["nl", "utr"], { lastOnly: true })).toBe("Utrecht");
    expect(getCascadeText(options, ["nl", "x"])).toBe("Netherlands / x");
    expect(getCascadeText(options, null)).toBe("");
    expect(getInitialCascadePath(options, ["nl", "rtm"])).toEqual(["nl", "rtm"]);
    expect(getInitialCascadePath(options, null)).toEqual(["nl"]);
  });
  it("searches in the whole path", () => {
    expect(searchCascade(options, "holl utr").map((one) => one.label)).toEqual(["Netherlands / Utrecht"]);
    expect(searchCascade(options, "amst")[0]!.disabled).toBe(true);
    expect(searchCascade(options, "netherl")).toHaveLength(3);
    expect(searchCascade(options, "netherl", { anyLevel: true })).toHaveLength(4);
  });
});

describe("notifications", () => {
  const items: NotificationItem[] = [
    { value: "1", title: "Old", date: "2026-12-01T10:00", read: true },
    { value: "2", title: "New", date: "2026-12-24T09:00", category: "mentions" },
    { value: "3", title: "Newer", date: "2026-12-24T11:00" },
    { value: "4", title: "Before", date: "2026-12-23T11:00" },
  ];
  it("groups by day with the newest first", () => {
    const groups = groupNotifications(items, { today: "2026-12-24" });
    expect(groups.map((one) => [one.label, one.items.map((item) => item.value).join("")])).toEqual([
      ["Today", "32"],
      ["Yesterday", "4"],
      ["Earlier", "1"],
    ]);
    expect(groupNotifications(items, { groupBy: "none" })).toHaveLength(1);
    expect(groupNotifications([])).toEqual([]);
  });
  it("counts and marks what is new", () => {
    const tabs = getNotificationTabs(items, [{ value: "mentions", label: "Mentions" }]);
    expect(tabs.map((tab) => tab.unread)).toEqual([3, 3, 1]);
    expect(filterNotifications(markAllRead(items, "mentions"), "unread")).toHaveLength(2);
    expect(filterNotifications(markAllRead(items), "unread")).toHaveLength(0);
  });
});

describe("the smaller ones", () => {
  it("toolbar: counts what fits", () => {
    expect(countFitting([40, 40, 40], 100, 8)).toBe(2);
    expect(countFitting([40, 40], 88, 8)).toBe(2);
    expect(countFitting([], 0, 8)).toBe(0);
  });
  it("choice cards: one, or more up to a number", () => {
    expect(getNextChoices(["a"], "b")).toEqual(["b"]);
    expect(getNextChoices(["a"], "a", { multiple: true })).toEqual([]);
    expect(getNextChoices(["a", "b"], "c", { multiple: true, max: 2 })).toEqual(["a", "b"]);
    expect(isChoiceDisabled(["a", "b"], "c", { multiple: true, max: 2 })).toBe(true);
    expect(isChoiceDisabled(["a", "b"], "a", { multiple: true, max: 2 })).toBe(false);
  });
  it("confirm dialog: compares what was typed", async () => {
    expect(matchesPhrase("  my   project ", { phrase: "my project" })).toBe(true);
    expect(matchesPhrase("My project", { phrase: "my project" })).toBe(false);
    expect(matchesPhrase("My project", { phrase: "my project", ignoreCase: true })).toBe(true);
    expect(matchesPhrase("", {})).toBe(true);
    expect(await runConfirm(undefined)).toEqual({ close: true, error: "" });
    expect(await runConfirm(() => "Still in use")).toEqual({ close: false, error: "Still in use" });
    expect(await runConfirm(() => Promise.resolve(false))).toEqual({ close: false, error: "" });
    expect((await runConfirm(() => Promise.reject(new Error("No network")))).error).toBe("No network");
  });
  it("input group: a field keeps what it chose itself", () => {
    const group = { size: "lg", disabled: true } as const;
    expect(getGroupedInputOptions({ size: "sm" }, group)).toMatchObject({
      size: "sm",
      disabled: true,
      fullWidth: true,
    });
    const own = { size: "sm" } as const;
    expect(getGroupedInputOptions(own, null)).toBe(own);
  });
  it("layout: columns, heading levels and marked words", () => {
    expect(getGridColumns({ columns: 3 })).toBe("repeat(3, minmax(0, 1fr))");
    expect(getGridColumns()).toContain("15rem");
    expect(getGridColumns({ columns: 3, minWidth: "10rem" })).toContain("max(10rem");
    expect(toHeadingLevel("3")).toBe(3);
    expect(toHeadingLevel(9)).toBe(1);
    expect(getHighlightParts("Café in São Paulo", ["cafe", "sao"])).toEqual([
      { text: "Café", match: true },
      { text: " in ", match: false },
      { text: "São", match: true },
      { text: " Paulo", match: false },
    ]);
    expect(getHighlightParts("abc", " ")).toEqual([{ text: "abc", match: false }]);
  });
});
