import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Input,
  Progress,
  RadioGroup,
  Radio,
  Slider,
  Switch,
} from "@nexa-ui/react";
import { useState, type CSSProperties } from "react";
import { CopyButton } from "../playgrounds/copy-button";

const COLORS = {
  Indigo: { primary: "#4f46e5", hover: "#4338ca", subtle: "#e0e7ff", text: "#3730a3" },
  Teal: { primary: "#0f766e", hover: "#115e59", subtle: "#ccfbf1", text: "#115e59" },
  Rose: { primary: "#be123c", hover: "#9f1239", subtle: "#ffe4e6", text: "#9f1239" },
  Slate: { primary: "#334155", hover: "#1e293b", subtle: "#e2e8f0", text: "#1e293b" },
} as const;

/** Change a few tokens and see them on real components, with the CSS to copy. */
export function ThemeBuilder() {
  const [name, setName] = useState<keyof typeof COLORS>("Teal");
  const [radius, setRadius] = useState(0.5);
  const color = COLORS[name];
  const variables: Record<string, string> = {
    "--nexa-color-primary": color.primary,
    "--nexa-color-primary-hover": color.hover,
    "--nexa-color-primary-contrast": "#ffffff",
    "--nexa-color-primary-subtle": color.subtle,
    "--nexa-color-primary-text": color.text,
    "--nexa-color-focus": color.primary,
    "--nexa-radius-sm": `${radius / 2}rem`,
    "--nexa-radius-md": `${radius}rem`,
    "--nexa-radius-lg": `${radius * 1.5}rem`,
  };
  const css = `:root {\n${Object.entries(variables)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n")}\n}`;

  return (
    <div className="playground" style={{ marginBlock: "1rem" }}>
      <div className="playground__preview" style={variables as CSSProperties}>
        <div className="demo-field">
          <div className="demo-row">
            <Button>Save</Button>
            <Button variant="secondary">Cancel</Button>
            <Badge color="primary">New</Badge>
          </div>
          <Input label="Name" defaultValue="Ada Lovelace" fullWidth />
          <div className="demo-row">
            <Checkbox defaultChecked>Remember me</Checkbox>
            <Switch defaultChecked>Updates</Switch>
          </div>
          <Progress label="Storage" value={64} showValue />
          <Alert status="success">Your theme works.</Alert>
        </div>
      </div>
      <div className="playground__controls" role="group" aria-label="Theme">
        <RadioGroup
          label="Main colour"
          size="sm"
          value={name}
          onValueChange={(next) => setName(next as keyof typeof COLORS)}
        >
          {Object.keys(COLORS).map((option) => (
            <Radio key={option} value={option}>
              {option}
            </Radio>
          ))}
        </RadioGroup>
        <Slider
          label="Corners"
          size="sm"
          min={0}
          max={1}
          step={0.125}
          value={radius}
          onValueChange={setRadius}
          showValue
          formatValue={(value) => `${value}rem`}
        />
      </div>
      <div className="playground__code">
        <pre tabIndex={0} aria-label="CSS for this theme">
          <code>{css}</code>
        </pre>
        <CopyButton text={css} />
      </div>
    </div>
  );
}
