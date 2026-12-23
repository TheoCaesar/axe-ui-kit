import { SLIDER_BUBBLES, SLIDER_COLORS, SLIDER_SIZES, SLIDER_TRACKS } from "@nexa-ui/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../button/button";
import { Input } from "../input/input";
import { Slider, type SliderProps } from "./slider";

const meta = {
  title: "Components/Slider",
  component: Slider,
  args: {
    label: "Volume",
    defaultValue: 40,
    min: 0,
    max: 100,
    step: 1,
    size: "md",
    color: "primary",
    track: "normal",
    bubble: "auto",
    showValue: true,
    marks: false,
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
  },
  render: (args) => <Slider {...args} style={{ width: "20rem" }} />,
} satisfies Meta<SliderProps>;

export default meta;
type Story = StoryObj<typeof meta>;

const euro = (value: number) => `€${value}`;
const stack = { display: "grid", gap: "2rem", width: "20rem" };

export const Single: Story = {};
export const Steps: Story = { args: { label: "Rating", max: 10, step: 1, defaultValue: 7, marks: true } };
export const Decimals: Story = { args: { label: "Opacity", max: 1, step: 0.05, defaultValue: 0.35 } };
export const BubbleAlways: Story = { args: { bubble: "always", showValue: false } };
export const InvertedTrack: Story = { args: { track: "inverted", label: "At least" } };
export const NoFilledPart: Story = { args: { track: "none" } };
export const FromTheMiddle: Story = {
  args: { label: "Balance", min: -50, max: 50, defaultValue: 20, origin: 0 },
};
export const Reversed: Story = { args: { reversed: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Invalid: Story = {
  args: { invalid: true, defaultValue: 95, errorText: "This is loud enough to damage your ears." },
};

export const Range: Story = {
  render: () => (
    <div style={{ width: "20rem" }}>
      <Slider label="Price" defaultValue={[20, 65]} showValue formatValue={euro} />
    </div>
  ),
};

/** The thumbs stay at least 20 apart. */
export const RangeWithMinimumDistance: Story = {
  render: () => (
    <div style={{ width: "20rem" }}>
      <Slider label="Price" defaultValue={[30, 60]} minDistance={20} showValue formatValue={euro} />
    </div>
  ),
};

export const ThreeThumbs: Story = {
  render: () => (
    <div style={{ width: "20rem" }}>
      <Slider
        label="Grade limits"
        defaultValue={[40, 60, 80]}
        thumbLabels={["Pass", "Good", "Excellent"]}
        showValue
      />
    </div>
  ),
};

const temperatures = [
  { value: 0, label: "0 °C" },
  { value: 20, label: "20 °C" },
  { value: 37, label: "37 °C" },
  { value: 100, label: "100 °C" },
];
export const MarksWithLabels: Story = {
  args: { label: "Temperature", marks: temperatures, defaultValue: 37, formatValue: (v) => `${v} °C` },
};
/** With `step={null}` only the marks can be chosen. */
export const OnlyTheMarks: Story = { args: { ...MarksWithLabels.args, step: null } };

export const Sizes: Story = {
  render: () => (
    <div style={stack}>
      {SLIDER_SIZES.map((size) => (
        <Slider key={size} label={size} size={size} defaultValue={50} />
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div style={stack}>
      {SLIDER_COLORS.map((color) => (
        <Slider key={color} label={color} color={color} defaultValue={50} />
      ))}
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "3rem" }}>
      <Slider vertical aria-label="Bass" defaultValue={30} />
      <Slider vertical aria-label="Middle" defaultValue={[30, 70]} />
      <Slider vertical aria-label="Temperature" defaultValue={37} marks={temperatures} />
    </div>
  ),
};

const speaker = "M11 5 6 9H2v6h4l5 4z";
export const WithIcons: Story = {
  args: {
    showValue: false,
    prefix: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={speaker} />
      </svg>
    ),
    suffix: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d={`${speaker}M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14`} />
      </svg>
    ),
  },
};

/** For an exact number, let people type it too. */
export const WithNumberField: Story = {
  render: function Render() {
    const [value, setValue] = useState(30);
    return (
      <div style={{ display: "flex", alignItems: "end", gap: "1rem", width: "26rem" }}>
        <Slider label="Width" value={value} onValueChange={setValue} />
        <Input
          aria-label="Width in percent"
          type="number"
          min={0}
          max={100}
          size="sm"
          suffix="%"
          value={String(value)}
          onValueChange={(text) => setValue(Math.min(100, Math.max(0, Number(text) || 0)))}
          style={{ width: "5rem" }}
        />
      </div>
    );
  },
};

/** `onValueChange` runs while dragging, `onValueCommit` only after letting go. */
export const ChangeAndCommit: Story = {
  render: function Render() {
    const [value, setValue] = useState([20, 60]);
    const [committed, setCommitted] = useState(value);
    return (
      <div style={{ width: "20rem" }}>
        <Slider label="Price" value={value} onValueChange={setValue} onValueCommit={setCommitted} />
        <p>
          Now {value.join("–")}, searched for {committed.join("–")}
        </p>
      </div>
    );
  },
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl" style={{ width: "20rem" }}>
      <Slider label="Volume (right to left)" defaultValue={30} showValue marks step={10} />
    </div>
  ),
};

export const InForm: Story = {
  render: function Render() {
    const [sent, setSent] = useState("");
    return (
      <form
        style={{ display: "grid", gap: "1rem", justifyItems: "start", width: "20rem" }}
        onSubmit={(event) => {
          event.preventDefault();
          setSent(new URLSearchParams(new FormData(event.currentTarget) as never).toString());
        }}
      >
        <Slider label="Price" name="price" defaultValue={[20, 80]} />
        <Button type="submit">Send</Button>
        <output>{sent}</output>
      </form>
    );
  },
};
