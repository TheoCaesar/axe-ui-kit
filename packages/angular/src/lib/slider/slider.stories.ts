import { SLIDER_BUBBLES, SLIDER_COLORS, SLIDER_SIZES, SLIDER_TRACKS, type SliderMark } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@analogjs/storybook-angular";
import { FormControl, ReactiveFormsModule, Validators } from "@angular/forms";
import { NexaInput } from "../input/input";
import { NexaSlider } from "./slider";

type Args = {
  label: string;
  errorText: string;
  value: number | number[];
  min: number;
  max: number;
  step: number | null;
  minDistance: number;
  marks: boolean | SliderMark[];
  size: (typeof SLIDER_SIZES)[number];
  color: (typeof SLIDER_COLORS)[number];
  track: (typeof SLIDER_TRACKS)[number];
  origin: number | undefined;
  bubble: (typeof SLIDER_BUBBLES)[number];
  showValue: boolean;
  formatValue: (value: number) => string;
  thumbLabels: string[] | undefined;
  reversed: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
};

const meta: Meta<Args> = {
  title: "Components/Slider",
  args: {
    label: "Volume",
    errorText: "This is loud enough to damage your ears.",
    value: 40,
    min: 0,
    max: 100,
    step: 1,
    minDistance: 0,
    marks: false,
    size: "md",
    color: "primary",
    track: "normal",
    origin: undefined,
    bubble: "auto",
    showValue: true,
    formatValue: String,
    thumbLabels: undefined,
    reversed: false,
    disabled: false,
    readOnly: false,
    invalid: false,
  },
  argTypes: {
    size: { control: "inline-radio", options: SLIDER_SIZES },
    color: { control: "inline-radio", options: SLIDER_COLORS },
    track: { control: "inline-radio", options: SLIDER_TRACKS },
    bubble: { control: "inline-radio", options: SLIDER_BUBBLES },
    marks: { control: "boolean" },
    formatValue: { control: false },
  },
  render: (args) => ({
    props: args,
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="width: 20rem"><nexa-slider [label]="label" [errorText]="errorText" [(value)]="value"
      [min]="min" [max]="max" [step]="step" [minDistance]="minDistance" [marks]="marks" [size]="size"
      [color]="color" [track]="track" [origin]="origin" [bubble]="bubble" [showValue]="showValue"
      [formatValue]="formatValue" [thumbLabels]="thumbLabels" [reversed]="reversed" [disabled]="disabled"
      [readOnly]="readOnly" [invalid]="invalid" /></div>`,
  }),
};

export default meta;
type Story = StoryObj<Args>;

const euro = (value: number) => `€${value}`;
const temperatures: SliderMark[] = [
  { value: 0, label: "0 °C" },
  { value: 20, label: "20 °C" },
  { value: 37, label: "37 °C" },
  { value: 100, label: "100 °C" },
];

export const Single: Story = {};
export const Steps: Story = { args: { label: "Rating", max: 10, value: 7, marks: true } };
export const Decimals: Story = { args: { label: "Opacity", max: 1, step: 0.05, value: 0.35 } };
export const BubbleAlways: Story = { args: { bubble: "always", showValue: false } };
export const InvertedTrack: Story = { args: { track: "inverted", label: "At least" } };
export const NoFilledPart: Story = { args: { track: "none" } };
export const FromTheMiddle: Story = { args: { label: "Balance", min: -50, max: 50, value: 20, origin: 0 } };
export const Reversed: Story = { args: { reversed: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Invalid: Story = { args: { invalid: true, value: 95 } };
export const Range: Story = { args: { label: "Price", value: [20, 65], formatValue: euro } };
/** The thumbs stay at least 20 apart. */
export const RangeWithMinimumDistance: Story = {
  args: { label: "Price", value: [30, 60], minDistance: 20, formatValue: euro },
};
export const ThreeThumbs: Story = {
  args: { label: "Grade limits", value: [40, 60, 80], thumbLabels: ["Pass", "Good", "Excellent"] },
};
export const MarksWithLabels: Story = {
  args: { label: "Temperature", marks: temperatures, value: 37, formatValue: (v) => `${v} °C` },
};
/** With `[step]="null"` only the marks can be chosen. */
export const OnlyTheMarks: Story = { args: { ...MarksWithLabels.args, step: null } };

export const Sizes: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="display: grid; gap: 2rem; width: 20rem">
      <nexa-slider label="sm" size="sm" [value]="50" />
      <nexa-slider label="md" size="md" [value]="50" />
      <nexa-slider label="lg" size="lg" [value]="50" />
    </div>`,
  }),
};

export const Colors: Story = {
  render: () => ({
    props: { colors: SLIDER_COLORS },
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="display: grid; gap: 2rem; width: 20rem">
      @for (color of colors; track color) { <nexa-slider [label]="color" [color]="color" [value]="50" /> }
    </div>`,
  }),
};

export const Vertical: Story = {
  render: () => ({
    props: { temperatures },
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="display: flex; gap: 3rem">
      <nexa-slider vertical ariaLabel="Bass" [value]="30" />
      <nexa-slider vertical ariaLabel="Middle" [value]="[30, 70]" />
      <nexa-slider vertical ariaLabel="Temperature" [value]="37" [marks]="temperatures" />
    </div>`,
  }),
};

export const WithIcons: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="width: 20rem"><nexa-slider label="Volume" [value]="40">
      <svg nexaPrefix width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M11 5 6 9H2v6h4l5 4z" />
      </svg>
      <svg nexaSuffix width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
      </svg>
    </nexa-slider></div>`,
  }),
};

/** For an exact number, let people type it too. */
export const WithNumberField: Story = {
  render: () => ({
    props: { value: 30, clamp: (text: string) => Math.min(100, Math.max(0, Number(text) || 0)) },
    moduleMetadata: { imports: [NexaSlider, NexaInput] },
    template: `<div style="display: flex; align-items: end; gap: 1rem; width: 26rem">
      <nexa-slider style="flex: 1" label="Width" [(value)]="value" />
      <nexa-input style="flex: none" ariaLabel="Width in percent" type="number" size="sm" [value]="'' + value"
        (valueChange)="value = clamp($event)"><span nexaSuffix>%</span></nexa-input>
    </div>`,
  }),
};

/** `valueChange` runs while dragging, `valueCommit` only after letting go. */
export const ChangeAndCommit: Story = {
  render: () => ({
    props: { value: [20, 60], committed: [20, 60] },
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div style="width: 20rem">
      <nexa-slider label="Price" [(value)]="value" (valueCommit)="committed = $event" />
      <p>Now {{ value.join("–") }}, searched for {{ committed.join("–") }}</p>
    </div>`,
  }),
};

export const RightToLeft: Story = {
  render: () => ({
    moduleMetadata: { imports: [NexaSlider] },
    template: `<div dir="rtl" style="width: 20rem">
      <nexa-slider label="Volume (right to left)" showValue marks step="10" [value]="30" />
    </div>`,
  }),
};

export const ReactiveForm: Story = {
  render: () => ({
    props: { control: new FormControl(40, Validators.max(80)) },
    moduleMetadata: { imports: [NexaSlider, ReactiveFormsModule] },
    template: `<div style="width: 20rem">
      <nexa-slider label="Volume" helperText="Go above 80 to see the error." errorText="80 at most."
        [formControl]="control" />
      <p>Value: {{ control.value }}</p>
    </div>`,
  }),
};
