---
"@nexa-ui/core": minor
"@nexa-ui/react": minor
"@nexa-ui/angular": minor
"@nexa-ui/tokens": minor
---

Charts and measures, drawn by nexa-ui itself:

- Everyday charts: LineChart, AreaChart, BarChart, ColumnChart, PieChart, DonutChart.
- Measures: Gauge, ActivityGauge, and `valuePosition` on Progress, for a value at the end, below, or in a label that moves along.
- Advanced charts: RadarChart, ScatterChart, BubbleChart, Heatmap, WaterfallChart, CandlestickChart, BulletChart, BoxPlot.
- WorkflowGraph: steps as boxes joined by lines.

Every chart has details on hover, tap and keyboard, a legend, optional patterns, and its values as a table. Themes have eight chart
colours, `--nexa-color-chart-1` to `-8`. `createTheme` takes your own with `charts`.

Change the colours of one chart with `colors`, of one value with `colorBy` on its series, or let people choose with `colorMenu`: a menu on
the chart with our own color picker and a way back. `pickedColors` is what they chose, so you can save it.
