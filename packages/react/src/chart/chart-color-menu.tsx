import {
  readChartColor,
  type ChartLabels,
  type ChartPickedColors,
  type ChartScene,
  type ChartSwatch,
  type FloatingReference,
} from "@nexa-ui/core";
import { type CSSProperties, type RefObject } from "react";
import { Button } from "../button/button";
import { ColorPanel } from "../color-picker/color-panel";
import { MenuGroup, MenuItem, MenuSeparator, PointMenu } from "../menu/menu";
import { Popover, PopoverAnchor, PopoverContent, PopoverTitle } from "../popover/popover";

export interface OpenColorMenu {
  /** Another number for every time it opens. */
  count: number;
  /** One colour, or all of them when nothing in particular was pressed. */
  swatches: ChartSwatch[];
  /** On the screen. */
  x: number;
  y: number;
  reference: FloatingReference;
  focus: "first" | "none";
}

export interface ColorPanelState {
  swatch: ChartSwatch;
  /** In the chart. */
  left: number;
  top: number;
  /** What it was, and the ready-made ones: "#4f46e5". */
  start: string | null;
  ready: string[];
  /** Null as long as nothing was chosen. */
  color: string | null;
}

const sample = (color: string) => (
  <span className="nexa-chart__sample" style={{ "--_c": color } as CSSProperties} />
);

/** The chart colours of the theme in this place, as the ready-made ones. */
export const getReadyColors = (place: HTMLElement): string[] => [
  ...new Set(
    [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => readChartColor(place, `var(--nexa-color-chart-${n})`) ?? []),
  ),
];

interface ColorMenuProps {
  menu: OpenColorMenu;
  scene: ChartScene;
  labels: ChartLabels;
  picked: ChartPickedColors;
  onChange: (swatch: ChartSwatch) => void;
  /** Without a swatch: all of them. */
  onReset: (swatch?: ChartSwatch) => void;
  onToggle: (id: string) => void;
  onClose: () => void;
}

/** What you can do with the colour that was pressed. */
export function ColorMenu({
  menu,
  scene,
  labels,
  picked,
  onChange,
  onReset,
  onToggle,
  onClose,
}: ColorMenuProps) {
  const only = menu.swatches.length === 1 ? menu.swatches[0]! : undefined;
  const item = only && scene.legend.find((one) => one.id === only.id && one.toggles);
  return (
    <PointMenu
      key={menu.count}
      size="sm"
      reference={menu.reference}
      focus={menu.focus}
      onClose={onClose}
      aria-label={only ? `${labels.colors}: ${only.label}` : labels.colors}
    >
      {only ? (
        <MenuGroup label={only.label}>
          <MenuItem icon={sample(only.color)} onClick={() => onChange(only)}>
            {labels.changeColor}
          </MenuItem>
          {picked[only.key] !== undefined && (
            <MenuItem inset onClick={() => onReset(only)}>
              {labels.originalColor}
            </MenuItem>
          )}
          {item && (
            <MenuItem inset onClick={() => onToggle(only.id)}>
              {item.hidden ? labels.show : labels.hide}
            </MenuItem>
          )}
        </MenuGroup>
      ) : (
        <>
          <MenuGroup label={labels.changeColor}>
            {menu.swatches.map((swatch) => (
              <MenuItem key={swatch.id} icon={sample(swatch.color)} onClick={() => onChange(swatch)}>
                {swatch.label}
              </MenuItem>
            ))}
          </MenuGroup>
          {menu.swatches.some((swatch) => picked[swatch.key] !== undefined) && (
            <>
              <MenuSeparator />
              <MenuItem inset onClick={() => onReset()}>
                {labels.originalColors}
              </MenuItem>
            </>
          )}
        </>
      )}
    </PointMenu>
  );
}

interface ColorPopoverProps {
  panel: ColorPanelState;
  labels: ChartLabels;
  changed: boolean;
  /** Where focus goes when it closes. */
  opener: RefObject<HTMLElement | null>;
  onColor: (color: string) => void;
  onReset: () => void;
  onClose: () => void;
}

/** The chart shows the colour while you choose. */
export function ColorPopover({
  panel,
  labels,
  changed,
  opener,
  onColor,
  onReset,
  onClose,
}: ColorPopoverProps) {
  return (
    <Popover open onOpenChange={(open) => !open && onClose()}>
      <PopoverAnchor className="nexa-chart__menu-anchor" style={{ left: panel.left, top: panel.top }} />
      <PopoverContent size="auto" modal placement="right-start" offset={8} finalFocus={opener}>
        <PopoverTitle>{panel.swatch.label}</PopoverTitle>
        <div className="nexa-chart__color-panel">
          <ColorPanel value={panel.color ?? panel.start} swatches={panel.ready} onValueChange={onColor} />
          <div className="nexa-chart__color-actions">
            <Button size="sm" variant="ghost" disabled={!changed} onClick={onReset}>
              {labels.originalColor}
            </Button>
            <Button size="sm" onClick={onClose}>
              {labels.done}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
