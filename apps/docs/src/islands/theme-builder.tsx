import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  CardBody,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Chip,
  ColorPanel,
  ColorPicker,
  ColumnChart,
  DonutChart,
  Input,
  List,
  ListItem,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  Progress,
  Select,
  Slider,
  Stat,
  Switch,
  Tabs,
  TabsList,
  TabsPanel,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from "@nexa-ui/react";
import {
  checkContrast,
  createTheme,
  suggestAccents,
  themePresets,
  themeToCss,
  themeToVariables,
  type Theme,
  type ThemeBorders,
  type ThemeDensity,
  type ThemeOptions,
  type ThemePreset,
  type ThemeShadows,
} from "@nexa-ui/tokens";
import { useState } from "react";
import { CopyButton } from "../playgrounds/copy-button";

type Mode = "light" | "dark";

/** What the controls show. createTheme() gets only what differs from the defaults. */
interface Choices {
  primary: string;
  accent: string | null;
  neutral: string | null;
  /** May be see-through. */
  page: string | null;
  /** The colours of charts. Null: they go with the main colour. */
  charts: readonly string[] | null;
  radius: number;
  pill: boolean;
  borders: ThemeBorders;
  shadows: ThemeShadows;
  density: ThemeDensity;
  font: string;
  headingFont: string;
  tabular: boolean;
  adjust: boolean;
  /** Comes with a ready-made theme. Each goes away when you change the light colour it belongs to. */
  dark: { primary?: string; accent?: string; page?: string };
}

const START: Choices = {
  primary: "#0f766e",
  accent: "#c2410c",
  neutral: null,
  page: null,
  charts: null,
  radius: 0.5,
  pill: false,
  borders: "default",
  shadows: "default",
  density: "default",
  font: "",
  headingFont: "",
  tabular: false,
  adjust: false,
  dark: {},
};
/** Fonts that computers already have. "" is the default. */
const FONTS = [
  { value: "", label: "Default" },
  { value: themePresets.forest.headingFont, label: "Serif" },
  { value: themePresets.graphite.font, label: "Helvetica" },
  { value: "ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace", label: "Monospace" },
];
const PRESETS = Object.keys(themePresets) as ThemePreset[];
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function fromPreset(name: ThemePreset): Choices {
  const options: ThemeOptions = themePresets[name];
  return {
    ...START,
    primary: options.primary,
    accent: options.accent ?? null,
    neutral: options.neutral ?? null,
    page: options.page ?? null,
    charts: options.charts ?? null,
    radius: options.radius ?? START.radius,
    pill: options.buttons === "pill",
    borders: options.borders ?? "default",
    shadows: options.shadows ?? "default",
    density: options.density ?? "default",
    font: options.font ?? "",
    headingFont: options.headingFont ?? "",
    tabular: options.numbers === "tabular",
    dark: options.dark ?? {},
  };
}

/** The parts of "#bfe1f673": the colour, and its opacity in percent. */
const solid = (color: string | null) => color?.slice(0, 7);
const opacity = (color: string) => Math.round((parseInt(color.slice(7) || "ff", 16) / 255) * 100);

function toOptions(choices: Choices): ThemeOptions {
  return {
    primary: choices.primary,
    ...(choices.accent && { accent: choices.accent }),
    ...(choices.neutral && { neutral: choices.neutral }),
    ...(choices.page && { page: choices.page }),
    ...(choices.charts && { charts: choices.charts }),
    ...(Object.values(choices.dark).some(Boolean) && { dark: choices.dark }),
    ...(choices.adjust && { adjust: true }),
    ...(choices.radius !== START.radius && { radius: choices.radius }),
    ...(choices.pill && { buttons: "pill" as const }),
    ...(choices.borders !== "default" && { borders: choices.borders }),
    ...(choices.shadows !== "default" && { shadows: choices.shadows }),
    ...(choices.density !== "default" && { density: choices.density }),
    ...(choices.tabular && { numbers: "tabular" as const }),
    ...(choices.font && { font: choices.font }),
    ...(choices.headingFont && { headingFont: choices.headingFont }),
  };
}

const payments = [
  { name: "Harbour Bakery", when: "Today", amount: "−€18.40", status: "Pending", color: "warning" },
  { name: "Salary", when: "Yesterday", amount: "+€2,411.00", status: "Received", color: "success" },
  { name: "City Energy", when: "21 December", amount: "−€111.75", status: "Paid", color: "neutral" },
] as const;

const months = [
  { month: "Oct", income: 2411, spent: 1840, saved: 250 },
  { month: "Nov", income: 2411, spent: 2105, saved: 180 },
  { month: "Dec", income: 2790, spent: 2360, saved: 250 },
];
const money = [
  { key: "income", label: "Income" },
  { key: "spent", label: "Spent" },
  { key: "saved", label: "Saved" },
];
const spending = [
  { label: "Home", value: 890 },
  { label: "Food", value: 420 },
  { label: "Travel", value: 310 },
  { label: "Health", value: 190 },
  { label: "Fun", value: 170 },
  { label: "Clothes", value: 140 },
  { label: "Gifts", value: 130 },
  { label: "Other", value: 110 },
];

function Preview() {
  return (
    <div className="theme-preview__content">
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Holiday account</CardTitle>
          <CardDescription>Shared with Grace</CardDescription>
        </CardHeader>
        <CardBody>
          <Stat
            label="Balance"
            value={1240.55}
            format={{ style: "currency", currency: "EUR" }}
            change={4.2}
          />
        </CardBody>
        <CardFooter>
          <Button>Send money</Button>
          <Button color="accent">Invite</Button>
          <Button variant="secondary">Cancel</Button>
        </CardFooter>
      </Card>
      <Card>
        <CardBody>
          <Tabs defaultValue="payments">
            <TabsList aria-label="Account">
              <TabsTrigger value="payments">Payments</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsPanel value="payments">
              <List aria-label="Payments" divided>
                {payments.map((one) => (
                  <ListItem
                    key={one.name}
                    start={
                      <Avatar
                        name={one.name}
                        size="sm"
                        color={one.name === "Salary" ? "accent" : "primary"}
                      />
                    }
                    description={one.when}
                    end={
                      <span className="theme-preview__amount">
                        {one.amount}
                        <Badge size="sm" color={one.color}>
                          {one.status}
                        </Badge>
                      </span>
                    }
                  >
                    {one.name}
                  </ListItem>
                ))}
              </List>
            </TabsPanel>
            <TabsPanel value="settings">
              <Input label="Name of the account" defaultValue="Holiday" fullWidth />
            </TabsPanel>
          </Tabs>
        </CardBody>
      </Card>
      <Card variant="elevated">
        <CardHeader>
          <CardTitle>Save every month</CardTitle>
        </CardHeader>
        <CardBody className="theme-preview__form">
          <Input label="Amount" defaultValue="250.00" prefix="€" helperText="You have €1,240.55." fullWidth />
          <div className="demo-row">
            <Checkbox defaultChecked>Remind me</Checkbox>
            <Switch defaultChecked color="accent">
              Round up
            </Switch>
          </div>
          <Progress label="Holiday" value={64} showValue />
        </CardBody>
      </Card>
      <Card>
        <CardBody className="theme-preview__charts">
          <ColumnChart
            label="Money per month"
            showLabel
            data={months}
            x="month"
            series={money}
            height={180}
          />
          <DonutChart label="Where it went" showLabel data={spending} height={180} />
        </CardBody>
      </Card>
      <div className="demo-row">
        <Badge color="primary">Primary</Badge>
        <Badge color="accent">Accent</Badge>
        <Chip color="primary" variant="solid">
          Savings
        </Chip>
        <Chip color="accent" variant="outline">
          Shared
        </Chip>
      </div>
    </div>
  );
}

const NAMES: Record<string, string> = {
  primary: "Main colour",
  accent: "Second colour",
  focus: "Focus ring",
  text: "Text",
  "text-muted": "Muted text",
  page: "page",
  surface: "cards",
  "surface-muted": "soft grey background",
  secondary: "grey button",
  border: "border",
  "border-control": "edge of fields",
  danger: "error message",
  success: "success",
  warning: "warning",
  info: "information",
};
/** "primary-contrast" on "primary-hover" → "Main colour: text on the colour, while pointing". */
function describe(color: string, on: string): string {
  const [brand = "", part] = color.split("-");
  if (part === "subtle") return `${capital(NAMES[brand] ?? "")}: soft background on the ${NAMES[on]}`;
  if (part === "text" && !["primary", "accent"].includes(brand) && on.endsWith("-subtle"))
    return `${capital(NAMES[brand] ?? "")}: text on its soft background`;
  if (!["primary", "accent"].includes(brand)) return `${capital(NAMES[color] ?? "")} on the ${NAMES[on]}`;
  const name = NAMES[brand];
  if (part === "contrast")
    return `${name}: text on it${on.endsWith("-hover") ? ", while pointing at it" : ""}`;
  if (part === "text")
    return `${name}: as text on ${on.endsWith("-subtle") ? "its soft background" : `the ${NAMES[on]}`}`;
  return `${name}: lines and icons on the ${NAMES[on]}`;
}

function Contrast({ theme, onAdjust }: { theme: Theme; onAdjust: () => void }) {
  const checks = checkContrast(theme);
  const failed = checks.filter((check) => !check.passes);
  // Only the page can be the cause, and the switch for a light colour doesn't help.
  const cards = failed.filter((check) => check.color === "surface");
  const lines = failed.filter((check) => check.color !== "surface");
  return (
    <div className="theme-builder__contrast">
      {failed.length === 0 ? (
        <Alert status="success" role="status">
          All {checks.length} checks pass. Text is readable (WCAG AA), and everything stands out from the
          page.
        </Alert>
      ) : (
        <Alert
          status="warning"
          role="status"
          title={
            lines.length > 0
              ? "Text is readable, but thin lines and icons may be hard to see"
              : "Cards are hard to tell from the page"
          }
          action={
            lines.length > 0 && (
              <Button size="sm" variant="secondary" onClick={onAdjust}>
                Fix it
              </Button>
            )
          }
        >
          {failed
            .map(
              (check) =>
                `${describe(check.color, check.on)}, ${check.theme} theme (${check.ratio.toFixed(1)} to 1)`,
            )
            .join(". ")}
          .{cards.length > 0 && " Give the page more opacity, or choose a darker colour for it."}
        </Alert>
      )}
      <details>
        <summary>All checks</summary>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Contrast checks">
          <table className="tokens">
            <thead>
              <tr>
                <th scope="col">What</th>
                <th scope="col">Theme</th>
                <th scope="col">Contrast</th>
                <th scope="col">Needed</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((check) => (
                <tr key={`${check.theme} ${check.color} ${check.on}`}>
                  <td>{describe(check.color, check.on)}</td>
                  <td>{capital(check.theme)}</td>
                  <td>{(Math.floor(check.ratio * 100) / 100).toFixed(2)}</td>
                  <td>{check.needed}</td>
                  <td>{check.passes ? "Passes" : "Too low"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

const CHART_SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

/** Eight colours to press. Changing one keeps the others where they are. */
function ChartColors({
  colors,
  own,
  onChange,
}: {
  colors: readonly string[];
  own: boolean;
  onChange: (colors: readonly string[] | null) => void;
}) {
  return (
    <div className="theme-builder__charts" role="group" aria-label="Colours of charts">
      <span>Colours of charts</span>
      <div>
        {colors.map((color, i) => (
          <Popover key={i}>
            <PopoverTrigger asChild>
              <button
                type="button"
                aria-label={`Chart colour ${i + 1}, ${color}`}
                style={{ background: color }}
              />
            </PopoverTrigger>
            <PopoverContent size="auto">
              <PopoverTitle>Chart colour {i + 1}</PopoverTitle>
              <ColorPanel
                value={color}
                onValueChange={(next) => onChange(colors.map((old, j) => (j === i ? next : old)))}
              />
            </PopoverContent>
          </Popover>
        ))}
      </div>
      <Button size="sm" variant="ghost" disabled={!own} onClick={() => onChange(null)}>
        Follow the main colour
      </Button>
    </div>
  );
}

/** Pick colours, see them on real components in light and dark, and copy the theme. */
export function ThemeBuilder() {
  const [choices, setChoices] = useState(START);
  const [mode, setMode] = useState<Mode>("light");
  const [output, setOutput] = useState("css");
  const change = (part: Partial<Choices>) => setChoices((now) => ({ ...now, ...part }));

  const options = toOptions(choices);
  const theme = createTheme(options);
  const same = PRESETS.find((name) => JSON.stringify(fromPreset(name)) === JSON.stringify(choices));
  const suggestions = suggestAccents(choices.primary);
  const css = themeToCss(theme).trim();
  const js = [
    `import { createTheme, themeToCss } from "@nexa-ui/tokens";`,
    "",
    `const theme = createTheme(${JSON.stringify(options, null, 2).replace(/"(\w+)":/g, "$1:")});`,
    `const css = themeToCss(theme);`,
  ].join("\n");
  const code = output === "css" ? css : js;

  return (
    <div className="playground theme-builder">
      <div
        className="theme-preview"
        data-nexa-theme={mode === "dark" ? "dark" : undefined}
        style={{
          ...themeToVariables(theme, mode),
          fontVariantNumeric: theme.numbers === "tabular" ? "tabular-nums" : "normal",
        }}
      >
        <Preview />
      </div>
      <div className="playground__controls" role="group" aria-label="Theme">
        <ToggleGroup
          aria-label="Show the theme in"
          variant="segmented"
          size="sm"
          fullWidth
          allowEmpty={false}
          value={[mode]}
          onValueChange={([next]) => setMode(next as Mode)}
        >
          <ToggleGroupItem value="light">Light</ToggleGroupItem>
          <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        </ToggleGroup>
        <Select
          label="Start from"
          size="sm"
          fullWidth
          options={PRESETS.map((name) => ({ value: name, label: capital(name) }))}
          placeholder="Own theme"
          value={same ?? null}
          onValueChange={(next) => next && setChoices(fromPreset(next as ThemePreset))}
        />
        <ColorPicker
          label="Main colour"
          size="sm"
          fullWidth
          value={choices.primary}
          onValueChange={(next) =>
            next && change({ primary: next, dark: { ...choices.dark, primary: undefined } })
          }
        />
        <ColorPicker
          label="Second colour"
          size="sm"
          fullWidth
          clearable
          placeholder="Same as the main one"
          value={choices.accent}
          onValueChange={(accent) => change({ accent })}
        />
        <div
          className="theme-builder__ideas"
          role="group"
          aria-label="Second colours that go with the main one"
        >
          <span>Ideas</span>
          {suggestions.map(({ name, color }) => (
            <button
              key={name}
              type="button"
              aria-label={`${capital(name)}, ${color}`}
              title={capital(name)}
              aria-pressed={choices.accent === color}
              style={{ background: color }}
              onClick={() => change({ accent: color })}
            />
          ))}
        </div>
        <ColorPicker
          label="Tint of the greys"
          size="sm"
          fullWidth
          clearable
          placeholder="Default greys"
          value={choices.neutral}
          onValueChange={(neutral) => change({ neutral })}
        />
        <ColorPicker
          label="Page"
          size="sm"
          fullWidth
          clearable
          placeholder="White"
          value={choices.page}
          alpha
          helperText={choices.page && `Opacity ${opacity(choices.page)}%`}
          onValueChange={(page) =>
            // Another opacity is still the same colour.
            change({
              page,
              ...(solid(page) !== solid(choices.page) && { dark: { ...choices.dark, page: undefined } }),
            })
          }
        />
        <ChartColors
          // What you chose, or else what the theme made of it.
          colors={choices.charts ?? CHART_SLOTS.map((slot) => theme.light.color?.[`chart-${slot}`] ?? "")}
          own={choices.charts !== null}
          onChange={(charts) => change({ charts })}
        />
        <Slider
          label="Corners"
          size="sm"
          min={0}
          max={1.25}
          step={0.125}
          value={choices.radius}
          onValueChange={(radius) => change({ radius })}
          showValue
          formatValue={(value) => `${value}rem`}
        />
        <Switch size="sm" checked={choices.pill} onCheckedChange={(pill) => change({ pill })}>
          Round buttons
        </Switch>
        <Select
          label="Borders"
          size="sm"
          fullWidth
          options={[
            { value: "soft", label: "Soft" },
            { value: "default", label: "Default" },
            { value: "strong", label: "Strong" },
          ]}
          value={choices.borders}
          onValueChange={(next) => next && change({ borders: next as ThemeBorders })}
        />
        <Select
          label="Shadows"
          size="sm"
          fullWidth
          options={[
            { value: "outline", label: "A line, no shadow" },
            { value: "crisp", label: "Crisp" },
            { value: "default", label: "Default" },
            { value: "soft", label: "Soft" },
          ]}
          value={choices.shadows}
          onValueChange={(next) => next && change({ shadows: next as ThemeShadows })}
        />
        <Select
          label="Font"
          size="sm"
          fullWidth
          options={FONTS.map(({ label }) => ({ value: label, label }))}
          value={FONTS.find((one) => one.value === choices.font)?.label ?? null}
          onValueChange={(next) => change({ font: FONTS.find((one) => one.label === next)?.value ?? "" })}
        />
        <Select
          label="Font of titles"
          size="sm"
          fullWidth
          options={FONTS.map(({ label }) => ({ value: label, label: label === "Default" ? "Same" : label }))}
          value={FONTS.find((one) => one.value === choices.headingFont)?.label ?? null}
          onValueChange={(next) =>
            change({ headingFont: FONTS.find((one) => one.label === next)?.value ?? "" })
          }
        />
        <Select
          label="Space"
          size="sm"
          fullWidth
          options={[
            { value: "compact", label: "Compact" },
            { value: "default", label: "Default" },
            { value: "comfortable", label: "Comfortable" },
          ]}
          value={choices.density}
          onValueChange={(next) => next && change({ density: next as ThemeDensity })}
        />
        <Switch size="sm" checked={choices.tabular} onCheckedChange={(tabular) => change({ tabular })}>
          Line up numbers
        </Switch>
        <Switch size="sm" checked={choices.adjust} onCheckedChange={(adjust) => change({ adjust })}>
          Darken a light colour
        </Switch>
      </div>
      <Contrast theme={theme} onAdjust={() => change({ adjust: true })} />
      <div className="playground__code">
        <ToggleGroup
          className="theme-builder__output"
          aria-label="Copy as"
          size="sm"
          variant="segmented"
          allowEmpty={false}
          value={[output]}
          onValueChange={([next = "css"]) => setOutput(next)}
        >
          <ToggleGroupItem value="css">CSS</ToggleGroupItem>
          <ToggleGroupItem value="js">TypeScript</ToggleGroupItem>
        </ToggleGroup>
        <pre tabIndex={0} aria-label={output === "css" ? "CSS for this theme" : "TypeScript for this theme"}>
          <code>{code}</code>
        </pre>
        <CopyButton text={code} />
      </div>
    </div>
  );
}
