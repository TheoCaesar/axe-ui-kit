import type { Meta, StoryObj } from "@storybook/react-vite";
import { createTheme, themePresets, themeToVariables, type Theme } from "@nexa-ui/tokens";
import type { CSSProperties } from "react";
import { Alert } from "../alert/alert";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle } from "../card/card";
import { Checkbox } from "../checkbox/checkbox";
import { Input } from "../input/input";
import { List, ListItem } from "../list/list";
import { Progress } from "../progress/progress";
import { Select } from "../select/select";
import { Stat } from "../stat/stat";
import { Switch } from "../switch/switch";
import { Tabs, TabsList, TabsTrigger } from "../tabs/tabs";

/** The default look and the ready-made themes. */
const themes = [
  { name: "Default", about: "No theme loaded", preset: null },
  { name: "Finance", about: "Cool grey, compact, crisp", preset: themePresets.finance },
  { name: "Ocean", about: "Pale blue, soft shadows", preset: themePresets.ocean },
  { name: "Forest", about: "Paper, earthy lines, serif titles", preset: themePresets.forest },
  { name: "Sunset", about: "Blush, round buttons, deep shadows", preset: themePresets.sunset },
  { name: "Graphite", about: "Black and white, square, no shadows", preset: themePresets.graphite },
];
const plain: Theme = { light: {}, dark: {}, numbers: "normal" };

/** A theme gives titles their own font with a rule. The panels here have only the variables, so it is repeated. */
const titleFont = ".theme-panel .nexa-card__title { font-family: var(--nexa-font-heading, inherit); }";

const payments = [
  { name: "Harbour Bakery", when: "Today", amount: "−€18.40", status: "Pending", color: "warning" },
  { name: "Salary", when: "Yesterday", amount: "+€2,411.00", status: "Received", color: "success" },
  { name: "City Energy", when: "21 December", amount: "−€111.75", status: "Paid", color: "neutral" },
] as const;
const euro = { style: "currency", currency: "EUR" } as const;
const periods = [
  { value: "month", label: "Every month" },
  { value: "week", label: "Every week" },
];

const page: CSSProperties = {
  background: "var(--nexa-color-page)",
  color: "var(--nexa-color-text)",
  fontFamily: "var(--nexa-font-family)",
};
const row: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "var(--nexa-space-3)",
};
const stack: CSSProperties = { display: "grid", gap: "var(--nexa-space-4)" };
const columns: CSSProperties = {
  display: "grid",
  gap: "var(--nexa-space-5)",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(19rem, 100%), 1fr))",
  alignItems: "start",
};

/** Part of an app, with the things that a theme changes most. */
const Sample = () => (
  <div style={columns}>
    <div style={stack}>
      <Card variant="elevated">
        <CardBody>
          <Stat label="Balance" value={1240.55} format={euro} change={4.2} helpText="this month" />
        </CardBody>
        <CardFooter>
          <Button>Send money</Button>
          <Button variant="secondary">Request</Button>
          <Button variant="ghost" color="accent">
            Invite
          </Button>
        </CardFooter>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Payments</CardTitle>
          <CardDescription>The last three</CardDescription>
        </CardHeader>
        <CardBody>
          <List aria-label="Payments" variant="outline" divided>
            {payments.map((one) => (
              <ListItem
                key={one.name}
                start={<Avatar name={one.name} size="sm" color="primary" />}
                description={one.when}
                end={
                  <span style={{ display: "grid", justifyItems: "end", gap: "0.25rem" }}>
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
        </CardBody>
      </Card>
    </div>
    <Card variant="elevated">
      <CardHeader>
        <CardTitle>Save for a holiday</CardTitle>
        <CardDescription>You can stop at any time</CardDescription>
      </CardHeader>
      <CardBody style={stack}>
        <Tabs defaultValue="plan" variant="enclosed" size="sm">
          <TabsList aria-label="Savings">
            <TabsTrigger value="plan">Plan</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
        </Tabs>
        <Input label="Amount" prefix="€" defaultValue="250.00" fullWidth />
        <Select label="How often" options={periods} defaultValue="month" fullWidth />
        <div style={row}>
          <Checkbox defaultChecked>Remind me</Checkbox>
          <Switch defaultChecked color="accent">
            Round up
          </Switch>
        </div>
        <Progress label="Saved" value={64} showValue />
        <Alert status="info">Your next payment is on 1 January.</Alert>
      </CardBody>
      <CardFooter>
        <Button color="accent">Start saving</Button>
        <Button variant="secondary">Cancel</Button>
      </CardFooter>
    </Card>
  </div>
);

const meta = {
  title: "Themes/Compare",
  parameters: { layout: "fullscreen", controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every theme next to each other. "Light" in the toolbar switches them all to dark. */
export const SideBySide: Story = {
  render: (_, { globals }) => {
    const mode = globals.mode === "dark" ? "dark" : "light";
    return (
      <div
        style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(26rem, 100%), 1fr))" }}
      >
        <style>{titleFont}</style>
        {themes.map(({ name, about, preset }) => {
          const theme = preset ? createTheme(preset) : plain;
          const numbers = theme.numbers === "tabular" ? "tabular-nums" : "normal";
          return (
            <section
              key={name}
              className="theme-panel"
              data-nexa-theme={mode === "dark" ? "dark" : undefined}
              style={{
                ...themeToVariables(theme, mode),
                ...page,
                fontVariantNumeric: numbers,
                padding: "1.5rem",
              }}
            >
              <h2 style={{ margin: 0, fontFamily: "var(--nexa-font-heading, inherit)" }}>{name}</h2>
              <p style={{ margin: "0 0 1.25rem", color: "var(--nexa-color-text-muted)" }}>{about}</p>
              <Sample />
            </section>
          );
        })}
      </div>
    );
  },
};

/** The theme you choose in the toolbar, on a whole page. */
export const ChosenTheme: Story = {
  render: () => (
    <div style={{ ...page, minHeight: "100vh", padding: "2rem", boxSizing: "border-box" }}>
      <Sample />
    </div>
  ),
};
