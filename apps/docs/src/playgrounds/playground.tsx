import type { Type } from "@angular/core";
import { Button, ColorPicker, Input, Select, Slider, Switch } from "@nexa-ui/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { AngularMount } from "../runtime/angular.ng";
import { getFramework, onFrameworkChange, type Framework } from "../runtime/framework";
import { toAttributes, type Control, type Values } from "./controls";
import { CopyButton } from "./copy-button";
import { highlight } from "./highlight";

export interface PlaygroundSpec {
  controls: Record<string, Control>;
  /** The live component in React. The Angular one is in src/playgrounds/angular/<slug>.ng.ts. */
  // Each spec knows its own props; the controls only hold plain values.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (values: any) => ReactNode;
  /** Code around the attributes. */
  react: (attributes: string, values: Values) => string;
  angular: (attributes: string, values: Values) => string;
  /** Attributes to show in the code even when they have the starting value. */
  always?: readonly string[];
  /** Give the component the full width, not its own size in the middle. */
  wide?: boolean;
}

const angularPlaygrounds = import.meta.glob<{ default: Type<unknown> }>("./angular/*.ng.ts");
const NONE = "–";

/** "closeOnEscape" → "Close on escape" */
const toLabel = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1).replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);

function Field({
  name,
  control,
  value,
  onChange,
}: {
  name: string;
  control: Control;
  value: Values[string];
  onChange: (value: Values[string]) => void;
}) {
  const label = toLabel(name);
  switch (control.type) {
    case "boolean":
      return (
        <Switch size="sm" checked={value === true} onCheckedChange={onChange}>
          {label}
        </Switch>
      );
    case "select": {
      const optional = control.value === undefined;
      return (
        <Select
          size="sm"
          fullWidth
          label={label}
          value={(value as string | undefined) ?? NONE}
          onValueChange={(next) => onChange(next === NONE || next === null ? control.value : next)}
          options={[...(optional ? [NONE] : []), ...control.options].map((option) => ({
            value: option,
            label: option,
          }))}
        />
      );
    }
    case "number":
      return (
        <Slider
          size="sm"
          label={label}
          showValue
          min={control.min}
          max={control.max}
          step={control.step}
          value={value as number}
          onValueChange={onChange}
        />
      );
    case "color":
      return (
        <ColorPicker
          size="sm"
          fullWidth
          clearable
          label={label}
          placeholder="From the theme"
          value={(value as string | undefined) ?? null}
          onValueChange={(next) => onChange(next ?? undefined)}
        />
      );
    case "colors": {
      const list = value as typeof control.value;
      return control.names.map((one, i) => (
        <ColorPicker
          key={one}
          size="sm"
          fullWidth
          clearable
          label={`Color of ${one}`}
          placeholder="From the theme"
          value={list[i] === control.value[i] ? null : String(list[i])}
          onValueChange={(next) => {
            const changed = list.map((old, j) => (j === i ? (next ?? control.value[i]!) : old));
            // The same list again when everything is back, so it is no longer in the code.
            onChange(changed.every((color, j) => color === control.value[j]) ? control.value : changed);
          }}
        />
      ));
    }
    case "text":
      return <Input size="sm" fullWidth label={label} value={value as string} onValueChange={onChange} />;
  }
}

function AngularPreview({ slug, values }: { slug: string; values: Values }) {
  const host = useRef<HTMLDivElement>(null);
  const mounted = useRef<AngularMount>(null);
  const latest = useRef(values);
  useEffect(() => {
    latest.current = values;
    mounted.current?.update({ args: values });
  }, [values]);
  useEffect(() => {
    let stopped = false;
    void Promise.all([angularPlaygrounds[`./angular/${slug}.ng.ts`]!(), import("../runtime/angular.ng")])
      .then(([{ default: component }, { mountAngular }]) =>
        stopped ? undefined : mountAngular(component, host.current!, { args: latest.current }),
      )
      .then((mount) => {
        if (stopped) mount?.destroy();
        else mounted.current = mount ?? null;
      });
    return () => {
      stopped = true;
      mounted.current?.destroy();
      mounted.current = null;
    };
  }, [slug]);
  return <div ref={host} className="playground__angular" />;
}

const onServer = (): Framework => "react";

/** A component with controls for its main options, and the code that belongs to them. */
export function Playground({ slug, spec }: { slug: string; spec: PlaygroundSpec }) {
  const framework = useSyncExternalStore(onFrameworkChange, getFramework, onServer);
  const initial = Object.fromEntries(
    Object.entries(spec.controls).map(([name, control]) => [name, control.value]),
  );
  const [values, setValues] = useState<Values>(initial);
  const changed = Object.keys(initial).some((name) => initial[name] !== values[name]);
  const code = spec[framework](toAttributes(spec.controls, values, framework, spec.always), values);

  return (
    <div className={`playground${spec.wide ? " playground--wide" : ""}`}>
      <div className={`playground__preview${spec.wide ? " playground__preview--wide" : ""}`}>
        {framework === "angular" ? <AngularPreview slug={slug} values={values} /> : spec.render(values)}
      </div>
      <div className="playground__controls" role="group" aria-label="Options">
        {Object.entries(spec.controls).map(([name, control]) => (
          <Field
            key={name}
            name={name}
            control={control}
            value={values[name]}
            onChange={(value) => setValues((all) => ({ ...all, [name]: value }))}
          />
        ))}
        <Button size="sm" variant="ghost" disabled={!changed} onClick={() => setValues(initial)}>
          Reset
        </Button>
      </div>
      <div className="playground__code">
        <pre tabIndex={0} aria-label="Code">
          <code>{highlight(code)}</code>
        </pre>
        <CopyButton text={code} />
      </div>
    </div>
  );
}
