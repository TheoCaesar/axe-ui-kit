import { BarChart } from "@nexa-ui/react";
import { bool, colors } from "../controls";
import type { PlaygroundSpec } from "../playground";

const rows = [
  { language: "JavaScript and TypeScript", share: 38 },
  { language: "Python", share: 27 },
  { language: "Java", share: 15 },
  { language: "Go", share: 9 },
];
const series = [{ key: "share", label: "Developers in %" }];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["the bars"]),
    showValues: bool(true),
    patterns: bool(),
    grid: bool(true),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  always: ["showValues"],
  wide: true,
  render: (props) => (
    <BarChart label="Most used languages" data={rows} x="language" series={series} {...props} />
  ),
  react: (a) => `<BarChart label="Most used languages" data={rows} x="language" series={series}${a} />`,
  angular: (a) =>
    `<nexa-bar-chart label="Most used languages" [data]="rows" x="language" [series]="series"${a} />`,
} satisfies PlaygroundSpec;
