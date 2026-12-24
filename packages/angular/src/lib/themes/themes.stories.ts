import { Component, input } from "@angular/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { createTheme, themePresets, themeToVariables, type Theme } from "@nexa-ui/tokens";
import { NEXA_ALERT } from "../alert/alert";
import { NEXA_AVATAR } from "../avatar/avatar";
import { NexaBadge } from "../badge/badge";
import { NexaButton } from "../button/button";
import { NEXA_CARD } from "../card/card";
import { NexaCheckbox } from "../checkbox/checkbox";
import { NexaInput } from "../input/input";
import { NEXA_LIST } from "../list/list";
import { NexaProgress } from "../progress/progress";
import { NexaSelect } from "../select/select";
import { NEXA_STAT } from "../stat/stat";
import { NexaSwitch } from "../switch/switch";
import { NEXA_TABS } from "../tabs/tabs";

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

const page =
  "background: var(--nexa-color-page); color: var(--nexa-color-text); font-family: var(--nexa-font-family);";
const stack = "display: grid; gap: var(--nexa-space-4)";
const row = "display: flex; flex-wrap: wrap; align-items: center; gap: var(--nexa-space-3)";
const columns =
  "display: grid; gap: var(--nexa-space-5); grid-template-columns: repeat(auto-fit, minmax(min(19rem, 100%), 1fr)); align-items: start";

/** Part of an app, with the things that a theme changes most. */
@Component({
  selector: "story-theme-sample",
  imports: [
    NEXA_ALERT,
    NEXA_AVATAR,
    NEXA_CARD,
    NEXA_LIST,
    NEXA_STAT,
    NEXA_TABS,
    NexaBadge,
    NexaButton,
    NexaCheckbox,
    NexaInput,
    NexaProgress,
    NexaSelect,
    NexaSwitch,
  ],
  template: `
    <div style="${columns}">
      <div style="${stack}">
        <nexa-card variant="elevated">
          <nexa-card-body>
            <nexa-stat
              label="Balance"
              [value]="1240.55"
              [format]="euro"
              [change]="4.2"
              helpText="this month"
            />
          </nexa-card-body>
          <nexa-card-footer>
            <button nexaButton>Send money</button>
            <button nexaButton variant="secondary">Request</button>
            <button nexaButton variant="ghost" color="accent">Invite</button>
          </nexa-card-footer>
        </nexa-card>
        <nexa-card>
          <nexa-card-header>
            <h3 nexaCardTitle>Payments</h3>
            <p nexaCardDescription>The last three</p>
          </nexa-card-header>
          <nexa-card-body>
            <ul nexaList aria-label="Payments" variant="outline" divided>
              @for (one of payments; track one.name) {
                <li nexaListItem [description]="one.when">
                  <nexa-avatar nexaListStart [name]="one.name" size="sm" color="primary" />
                  {{ one.name }}
                  <span nexaListEnd style="display: grid; justify-items: end; gap: 0.25rem">
                    {{ one.amount }}
                    <span nexaBadge size="sm" [color]="one.color">{{ one.status }}</span>
                  </span>
                </li>
              }
            </ul>
          </nexa-card-body>
        </nexa-card>
      </div>
      <nexa-card variant="elevated">
        <nexa-card-header>
          <h3 nexaCardTitle>Save for a holiday</h3>
          <p nexaCardDescription>You can stop at any time</p>
        </nexa-card-header>
        <nexa-card-body style="${stack}">
          <nexa-tabs value="plan" variant="enclosed" size="sm">
            <div nexaTabList aria-label="Savings">
              <button nexaTab value="plan">Plan</button>
              <button nexaTab value="history">History</button>
            </div>
          </nexa-tabs>
          <nexa-input label="Amount" value="250.00" fullWidth><span nexaPrefix>€</span></nexa-input>
          <nexa-select label="How often" [options]="periods" value="month" fullWidth />
          <div style="${row}">
            <nexa-checkbox [checked]="true">Remind me</nexa-checkbox>
            <nexa-switch [checked]="true" color="accent">Round up</nexa-switch>
          </div>
          <nexa-progress label="Saved" value="64" showValue />
          <nexa-alert status="info">Your next payment is on 1 January.</nexa-alert>
        </nexa-card-body>
        <nexa-card-footer>
          <button nexaButton color="accent">Start saving</button>
          <button nexaButton variant="secondary">Cancel</button>
        </nexa-card-footer>
      </nexa-card>
    </div>
  `,
  // A theme gives titles their own font with a rule. The panels have only the variables, so it is repeated.
  styles: "[nexaCardTitle] { font-family: var(--nexa-font-heading, inherit); }",
})
class ThemeSample {
  readonly payments = payments;
  readonly euro = euro;
  readonly periods = periods;
}

@Component({
  selector: "story-theme-panel",
  imports: [ThemeSample],
  template: `
    <section
      class="theme-panel"
      [attr.data-nexa-theme]="mode() === 'dark' ? 'dark' : null"
      [style]="variables()"
      [style.font-variant-numeric]="numbers()"
    >
      <h2 style="margin: 0; font-family: var(--nexa-font-heading, inherit)">{{ name() }}</h2>
      <p style="margin: 0 0 1.25rem; color: var(--nexa-color-text-muted)">{{ about() }}</p>
      <story-theme-sample />
    </section>
  `,
  styles: `
    .theme-panel {
      box-sizing: border-box;
      height: 100%;
      padding: 1.5rem;
      background: var(--nexa-color-page);
      color: var(--nexa-color-text);
      font-family: var(--nexa-font-family);
    }
  `,
})
class ThemePanel {
  readonly name = input.required<string>();
  readonly about = input.required<string>();
  readonly theme = input.required<Theme>();
  readonly mode = input<"light" | "dark">("light");
  protected readonly variables = () => themeToVariables(this.theme(), this.mode());
  protected readonly numbers = () => (this.theme().numbers === "tabular" ? "tabular-nums" : "normal");
}

const meta: Meta = {
  title: "Themes/Compare",
  parameters: { layout: "fullscreen", controls: { disable: true } },
};

export default meta;
type Story = StoryObj;

/** Every theme next to each other. "Light" in the toolbar switches them all to dark. */
export const SideBySide: Story = {
  render: (_, { globals }) => ({
    moduleMetadata: { imports: [ThemePanel] },
    props: {
      mode: globals["mode"] === "dark" ? "dark" : "light",
      themes: themes.map((one) => ({ ...one, theme: one.preset ? createTheme(one.preset) : plain })),
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(26rem, 100%), 1fr))">
        @for (one of themes; track one.name) {
          <story-theme-panel [name]="one.name" [about]="one.about" [theme]="one.theme" [mode]="mode" />
        }
      </div>`,
  }),
};

/** The theme you choose in the toolbar, on a whole page. */
export const ChosenTheme: Story = {
  render: () => ({
    moduleMetadata: { imports: [ThemeSample] },
    template: `<div style="${page} min-height: 100vh; padding: 2rem; box-sizing: border-box"><story-theme-sample /></div>`,
  }),
};
