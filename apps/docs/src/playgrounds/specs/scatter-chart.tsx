import { ScatterChart } from "@nexa-ui/react";
import { bool, colors } from "../controls";
import type { PlaygroundSpec } from "../playground";

const homes = [
  { x: 48, y: 295, label: "Mill Street", group: "city" },
  { x: 61, y: 352, label: "Park Lane", group: "city" },
  { x: 74, y: 418, label: "Canal Road", group: "city" },
  { x: 92, y: 455, label: "Station Square", group: "city" },
  { x: 110, y: 540, label: "Tower View", group: "city" },
  { x: 70, y: 228, label: "Church Path", group: "village" },
  { x: 95, y: 290, label: "Mill Farm", group: "village" },
  { x: 118, y: 332, label: "Oak House", group: "village" },
  { x: 140, y: 415, label: "Meadow End", group: "village" },
];
const groups = [
  { key: "city", label: "City" },
  { key: "village", label: "Village" },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["City", "Village"]),
    trendLine: bool(),
    patterns: bool(),
    grid: bool(true),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => (
    <ScatterChart
      label="Homes for sale"
      data={homes}
      groups={groups}
      xTitle="Size in m²"
      yTitle="Price in € 1,000"
      {...props}
    />
  ),
  react: (a) =>
    `<ScatterChart label="Homes for sale" data={homes} groups={groups} xTitle="Size in m²" yTitle="Price in € 1,000"${a} />`,
  angular: (a) =>
    `<nexa-scatter-chart label="Homes for sale" [data]="homes" [groups]="groups" xTitle="Size in m²" yTitle="Price in € 1,000"${a} />`,
} satisfies PlaygroundSpec;
