import {
  Alert,
  Avatar,
  Badge,
  Button,
  Checkbox,
  Chip,
  ColorPicker,
  Input,
  List,
  ListItem,
  Progress,
  Select,
  Slider,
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
  darkTokens,
  suggestAccents,
  themePresets,
  themeToCss,
  tokens,
  type Theme,
  type ThemeDensity,
  type ThemeOptions,
  type ThemePreset,
} from "@nexa-ui/tokens";
import { useState, type CSSProperties } from "react";
import { CopyButton } from "../playgrounds/copy-button";

type Mode = "light" | "dark";

/** What the controls show. createTheme() gets only what differs from the defaults. */
interface Choices {
  primary: string;
  accent: string | null;
  neutral: string | null;
  radius: number;
  density: ThemeDensity;
  tabular: boolean;
  adjust: boolean;
}

const START: Choices = {
  primary: "#0f766e",
  accent: "#c2410c",
  neutral: null,
  radius: 0.5,
  density: "default",
  tabular: false,
  adjust: false,
};
const PRESETS = Object.keys(themePresets) as ThemePreset[];
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function fromPreset(name: ThemePreset): Choices {
  const options: ThemeOptions = themePresets[name];
  return {
    primary: options.primary,
    accent: options.accent ?? null,
    neutral: options.neutral ?? null,
    radius: options.radius ?? 0.5,
    density: options.density ?? "default",
    tabular: options.numbers === "tabular",
    adjust: false,
  };
}

function toOptions(choices: Choices): ThemeOptions {
  return {
    primary: choices.primary,
    ...(choices.accent && { accent: choices.accent }),
    ...(choices.neutral && { neutral: choices.neutral }),
    ...(choices.adjust && { adjust: true }),
    ...(choices.radius !== 0.5 && { radius: choices.radius }),
    ...(choices.density !== "default" && { density: choices.density }),
    ...(choices.tabular && { numbers: "tabular" as const }),
  };
}

/**
 * All variables for one theme, as inline styles. The defaults are in it as well, so the preview can be light on a dark
 * page, and the other way round.
 */
function toStyle(theme: Theme, mode: Mode): CSSProperties {
  const layers = [tokens, theme.light, ...(mode === "dark" ? [darkTokens, theme.dark] : [])];
  const style: Record<string, string> = {};
  for (const layer of layers) {
    for (const [group, values] of Object.entries(layer)) {
      for (const [name, value] of Object.entries(values as Record<string, string>)) {
        style[`--nexa-${group}-${name}`] = value;
      }
    }
  }
  if (theme.numbers === "tabular") style.fontVariantNumeric = "tabular-nums";
  return style as CSSProperties;
}

const payments = [
  { name: "Harbour Bakery", when: "Today", amount: "−€18.40", status: "Pending", color: "warning" },
  { name: "Salary", when: "Yesterday", amount: "+€2,411.00", status: "Received", color: "success" },
  { name: "City Energy", when: "21 December", amount: "−€111.75", status: "Paid", color: "neutral" },
] as const;

function Preview() {
  return (
    <div className="theme-preview__content">
      <div className="demo-row">
        <Button>Send money</Button>
        <Button color="accent">Invite</Button>
        <Button variant="secondary">Cancel</Button>
        <Button variant="ghost" color="primary">
          Details
        </Button>
      </div>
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
      <Tabs defaultValue="payments">
        <TabsList aria-label="Account">
          <TabsTrigger value="payments">Payments</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>
        <TabsPanel value="payments">
          <List aria-label="Payments" variant="outline" divided>
            {payments.map((one) => (
              <ListItem
                key={one.name}
                start={
                  <Avatar name={one.name} size="sm" color={one.name === "Salary" ? "accent" : "primary"} />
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
      <Input label="Amount" defaultValue="250.00" prefix="€" helperText="You have €1,240.55." fullWidth />
      <div className="demo-row">
        <Checkbox defaultChecked>Every month</Checkbox>
        <Switch defaultChecked>Message me</Switch>
        <Switch defaultChecked color="accent">
          Round up
        </Switch>
      </div>
      <Progress label="Holiday" value={64} showValue />
      <Progress label="New bike" value={38} showValue color="accent" />
    </div>
  );
}

const NAMES: Record<string, string> = {
  primary: "Main colour",
  accent: "Second colour",
  focus: "Focus ring",
  text: "Text",
  "text-muted": "Muted text",
  surface: "page",
  "surface-muted": "grey background",
};
/** "primary-contrast" on "primary-hover" → "Main colour: text on the colour, while pointing". */
function describe(color: string, on: string): string {
  const [brand = "", part] = color.split("-");
  if (!["primary", "accent"].includes(brand)) return `${NAMES[color]} on the ${NAMES[on]}`;
  const name = NAMES[brand];
  if (part === "contrast")
    return `${name}: text on it${on.endsWith("-hover") ? ", while pointing at it" : ""}`;
  if (part === "text") return `${name}: as text on ${on === "surface" ? "the page" : "its soft background"}`;
  return `${name}: lines and icons on the page`;
}

function Contrast({ theme, onAdjust }: { theme: Theme; onAdjust: () => void }) {
  const checks = checkContrast(theme);
  const failed = checks.filter((check) => !check.passes);
  return (
    <div className="theme-builder__contrast">
      {failed.length === 0 ? (
        <Alert status="success" role="status">
          All {checks.length} contrast checks pass (WCAG AA).
        </Alert>
      ) : (
        <Alert
          status="warning"
          role="status"
          title="Text is readable, but thin lines and icons may be hard to see"
          action={
            <Button size="sm" variant="secondary" onClick={onAdjust}>
              Fix it
            </Button>
          }
        >
          {failed
            .map(
              (check) =>
                `${describe(check.color, check.on)}, ${check.theme} theme (${check.ratio.toFixed(1)} to 1)`,
            )
            .join(". ")}
          .
        </Alert>
      )}
      <details>
        <summary>All contrast checks</summary>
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
                  <td>{(Math.floor(check.ratio * 10) / 10).toFixed(1)}</td>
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
        style={toStyle(theme, mode)}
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
          onValueChange={(next) => next && change({ primary: next })}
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
