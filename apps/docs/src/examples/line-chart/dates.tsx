import { LineChart } from "@nexa-ui/react";

const rows = [
  { day: "2026-09-01", visitors: 310 },
  { day: "2026-09-08", visitors: 342 },
  { day: "2026-09-22", visitors: 401 },
  { day: "2026-10-13", visitors: 388 },
  { day: "2026-11-03", visitors: 460 },
  { day: "2026-11-30", visitors: 512 },
];
const series = [{ key: "visitors", label: "Visitors" }];

export default function Dates() {
  return <LineChart label="Visitors" data={rows} x="day" xScale="time" series={series} curve="smooth" dots />;
}
