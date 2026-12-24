import { BubbleChart } from "@nexa-ui/react";
import { bool, colors, number } from "../controls";
import type { PlaygroundSpec } from "../playground";

const companies = [
  { label: "Alder", x: 4, y: 12, size: 80, group: "software" },
  { label: "Birch", x: 9, y: 21, size: 320, group: "software" },
  { label: "Cedar", x: 14, y: 17, size: 610, group: "retail" },
  { label: "Dogwood", x: 18, y: 32, size: 240, group: "software" },
  { label: "Elm", x: 23, y: 9, size: 900, group: "retail" },
  { label: "Fir", x: 27, y: 26, size: 450, group: "retail" },
];
const groups = [
  { key: "software", label: "Software" },
  { key: "retail", label: "Retail" },
];

export default {
  controls: {
    colorMenu: bool(),
    colors: colors(["Software", "Retail"]),
    showLabels: bool(true),
    maxRadius: number(32, 12, 56),
    patterns: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  always: ["showLabels"],
  wide: true,
  render: (props) => (
    <BubbleChart
      label="Companies"
      data={companies}
      groups={groups}
      xTitle="Years old"
      yTitle="Growth in %"
      sizeTitle="Employees"
      {...props}
    />
  ),
  react: (a) =>
    `<BubbleChart label="Companies" data={companies} groups={groups} xTitle="Years old" yTitle="Growth in %" sizeTitle="Employees"${a} />`,
  angular: (a) =>
    `<nexa-bubble-chart label="Companies" [data]="companies" [groups]="groups" xTitle="Years old" yTitle="Growth in %" sizeTitle="Employees"${a} />`,
} satisfies PlaygroundSpec;
