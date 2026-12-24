import { RADAR_CHART_GRIDS } from "@nexa-ui/core";
import { RadarChart } from "@nexa-ui/react";
import { bool, colors, oneOf } from "../controls";
import type { PlaygroundSpec } from "../playground";

const rows = [
  { skill: "Speed", team: 78, average: 62 },
  { skill: "Quality", team: 88, average: 70 },
  { skill: "Planning", team: 54, average: 66 },
  { skill: "Teamwork", team: 91, average: 74 },
  { skill: "Testing", team: 69, average: 58 },
];
const series = [
  { key: "team", label: "Our team" },
  { key: "average", label: "Average" },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Our team", "Average"]),
    grid: oneOf(RADAR_CHART_GRIDS, "polygon"),
    dots: bool(true),
    filled: bool(true),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <RadarChart label="Skills" data={rows} x="skill" series={series} max={100} {...props} />,
  react: (a) => `<RadarChart label="Skills" data={rows} x="skill" series={series} max={100}${a} />`,
  angular: (a) =>
    `<nexa-radar-chart label="Skills" [data]="rows" x="skill" [series]="series" [max]="100"${a} />`,
} satisfies PlaygroundSpec;
