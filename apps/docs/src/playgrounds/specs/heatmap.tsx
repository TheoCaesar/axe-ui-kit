import { Heatmap } from "@nexa-ui/react";
import { bool, color } from "../controls";
import type { PlaygroundSpec } from "../playground";

const cells = ["Mon", "Tue", "Wed", "Thu", "Fri"].flatMap((day, d) =>
  ["9:00", "11:00", "13:00", "15:00", "17:00"].map((hour, h) => ({
    x: hour,
    y: day,
    value: 20 + ((d * 17 + h * 23) % 60) + h * 5,
  })),
);

export default {
  controls: {
    colorMenu: bool(),
    color: color(),
    showValues: bool(),
    showLabel: bool(),
    tableButton: bool(),
    bordered: bool(),
  },
  wide: true,
  render: (props) => <Heatmap label="Busy hours" data={cells} {...props} />,
  react: (a) => `<Heatmap label="Busy hours" data={cells}${a} />`,
  angular: (a) => `<nexa-heatmap label="Busy hours" [data]="cells"${a} />`,
} satisfies PlaygroundSpec;
