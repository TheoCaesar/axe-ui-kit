import {
  CHART_DEFAULTS,
  CHART_LEGEND_LINE_PATH,
  CHART_PATTERN_PATHS,
  CHART_START_WIDTH,
  attachChart,
  cx,
  getChartClassName,
  getChartLabels,
  getChartLegend,
  getChartPointInfo,
  getChartPointText,
  getChartTableRows,
  placeChartTooltip,
  watchChartWidth,
  type ChartContext,
  type ChartLabels,
  type ChartLegendItem,
  type ChartOptions,
  type ChartPointInfo,
  type ChartScene,
} from "@nexa-ui/core";
import {
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { useLatest } from "../utils/use-latest";

/** What every chart takes, besides its own options. */
export interface ChartProps extends ChartOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** What the chart shows, such as "Revenue per month". Read by screen readers, and shown with `showLabel`. */
  label: string;
  /** Such as "nl". Default: the language of the browser. */
  locale?: string;
  /** Texts, for translation. */
  labels?: Partial<ChartLabels>;
  /** Called with what is pointed at, by mouse, finger or keyboard. And with null when that ends. */
  onActiveChange?: (point: ChartPointInfo | null) => void;
  /** Called on a click, a tap, or Enter. */
  onPointSelect?: (point: ChartPointInfo) => void;
  /** Your own content for the details. */
  renderTooltip?: (point: ChartPointInfo) => ReactNode;
  ref?: Ref<HTMLElement>;
}

const variables = (values: Record<string, string | number | undefined>) => values as CSSProperties;

/** Draws any scene of the core. Only used inside the kit. */
export function ChartFrame({
  build,
  label,
  height = CHART_DEFAULTS.height,
  legend,
  patterns,
  tooltip = CHART_DEFAULTS.tooltip,
  bordered,
  showLabel,
  tableButton,
  locale,
  labels: ownLabels,
  onActiveChange,
  onPointSelect,
  renderTooltip,
  className,
  ref,
  ...rest
}: ChartProps & { build: (context: ChartContext) => ChartScene }) {
  const labels = getChartLabels(ownLabels);
  const [width, setWidth] = useState(CHART_START_WIDTH);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [highlight, setHighlight] = useState<string | null>(null);
  const [asTable, setAsTable] = useState(false);
  const scene = build({ width, height, hidden, patterns, locale, labels });
  const place = getChartLegend(legend, scene);

  const toggle = (id: string) => {
    const next = new Set(hidden);
    if (!next.delete(id)) next.add(id);
    setHidden(next);
    setHighlight(null);
  };

  return (
    <figure
      {...rest}
      ref={ref}
      aria-label={label}
      className={cx(getChartClassName({ bordered, legend: place }), className)}
    >
      {(showLabel || tableButton) && (
        <div className="nexa-chart__header">
          {showLabel && (
            <span className="nexa-chart__label" aria-hidden="true">
              {label}
            </span>
          )}
          {tableButton && (
            <button type="button" className="nexa-chart__table-button" onClick={() => setAsTable(!asTable)}>
              {asTable ? labels.showChart : labels.showTable}
            </button>
          )}
        </div>
      )}
      {asTable ? (
        <div
          className="nexa-chart__table-scroll"
          style={{ maxHeight: height }}
          tabIndex={0}
          role="region"
          aria-label={label}
        >
          <ChartTable scene={scene} label={label} visible />
        </div>
      ) : (
        <>
          <div className="nexa-chart__body">
            <ChartPlot
              scene={scene}
              label={label}
              labels={labels}
              highlight={highlight}
              tooltip={tooltip}
              onWidth={setWidth}
              onActiveChange={onActiveChange}
              onPointSelect={onPointSelect}
              renderTooltip={renderTooltip}
            />
            {place !== "none" && <Legend scene={scene} onToggle={toggle} onHighlight={setHighlight} />}
          </div>
          <div className="nexa-visually-hidden">
            <ChartTable scene={scene} label={label} visible={false} />
          </div>
        </>
      )}
    </figure>
  );
}

interface PlotProps extends Pick<
  ChartProps,
  "label" | "tooltip" | "onActiveChange" | "onPointSelect" | "renderTooltip"
> {
  scene: ChartScene;
  labels: ChartLabels;
  highlight: string | null;
  onWidth: (width: number) => void;
}

/** Has its own state, so pointing at something doesn't calculate the whole chart again. */
function ChartPlot({
  scene,
  label,
  labels,
  highlight,
  tooltip,
  onWidth,
  onActiveChange,
  onPointSelect,
  renderTooltip,
}: PlotProps) {
  const id = useId();
  const plot = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [aloud, setAloud] = useState(false);
  const point = active === null ? undefined : scene.points[active];
  const latest = useLatest({ scene, active, onWidth, onActiveChange, onPointSelect });

  useEffect(() => watchChartWidth(plot.current!, (width) => latest.current.onWidth(width)), [latest]);
  useEffect(
    () =>
      attachChart(plot.current!, {
        getScene: () => latest.current.scene,
        getActive: () => latest.current.active,
        onActive: (index, spoken) => {
          // At once, as a fast pointer can be ahead of the next render.
          latest.current.active = index;
          setActive(index);
          setAloud(spoken);
          const now = index === null ? undefined : latest.current.scene.points[index];
          latest.current.onActiveChange?.(now ? getChartPointInfo(now) : null);
        },
        onSelect: (index) => {
          const now = latest.current.scene.points[index];
          if (now) latest.current.onPointSelect?.(getChartPointInfo(now));
        },
      }),
    [latest],
  );
  useLayoutEffect(() => {
    if (box.current && point) placeChartTooltip(box.current, plot.current!, scene, point);
  });

  const empty = scene.marks.length === 0;
  return (
    <div
      ref={plot}
      className="nexa-chart__plot"
      role={empty ? undefined : "application"}
      aria-label={empty ? undefined : [label, scene.summary].filter(Boolean).join(", ")}
      aria-describedby={empty ? undefined : `${id}hint`}
      tabIndex={empty ? undefined : 0}
      data-active={point ? "" : undefined}
    >
      <Drawing scene={scene} id={id} highlight={highlight} />
      {point && point.active.length > 0 && (
        <svg
          className="nexa-chart__svg"
          viewBox={`0 0 ${scene.width} ${scene.height}`}
          style={{ position: "absolute", inset: 0, height: scene.height, pointerEvents: "none" }}
          aria-hidden="true"
        >
          {point.active.map((shape, i) => (
            <path
              key={i}
              className={`nexa-chart__${shape.part}`}
              d={shape.d}
              style={variables({ "--_c": shape.color })}
            />
          ))}
        </svg>
      )}
      {empty && <div className="nexa-chart__empty">{labels.noData}</div>}
      {tooltip && point && (
        <div ref={box} className="nexa-chart__tooltip" aria-hidden="true">
          {renderTooltip ? (
            renderTooltip(getChartPointInfo(point))
          ) : (
            <>
              {point.title && <div className="nexa-chart__tooltip-title">{point.title}</div>}
              {point.details.map((detail, i) => (
                <div key={i} className="nexa-chart__detail">
                  {detail.color && (
                    <span className="nexa-chart__detail-key" style={variables({ "--_c": detail.color })} />
                  )}
                  <span className="nexa-chart__detail-label">{detail.label}</span>
                  <span className="nexa-chart__detail-value">{detail.value}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
      <span id={`${id}hint`} hidden>
        {labels.hint}
      </span>
      <span className="nexa-visually-hidden" aria-live="polite">
        {aloud && point ? getChartPointText(point) : ""}
      </span>
    </div>
  );
}

const patternId = (id: string, index: number) => `${id}p${index}`;

const Drawing = memo(function Drawing({
  scene,
  id,
  highlight,
}: {
  scene: ChartScene;
  id: string;
  highlight: string | null;
}) {
  return (
    <svg
      className="nexa-chart__svg"
      viewBox={`0 0 ${scene.width} ${scene.height}`}
      style={{ height: scene.height }}
      aria-hidden="true"
    >
      <PatternDefs scene={scene} id={id} />
      {scene.marks.map((mark, i) => {
        const dim = highlight !== null && mark.series !== undefined && mark.series !== highlight;
        const name = cx(`nexa-chart__${mark.part}`, dim && "nexa-chart__dim");
        if (mark.type === "text")
          return (
            <text
              key={i}
              className={name}
              x={mark.x}
              y={mark.y}
              textAnchor={mark.anchor}
              style={variables({ "--_c": mark.color })}
            >
              {mark.text}
            </text>
          );
        return (
          <path
            key={i}
            className={name}
            d={mark.d}
            opacity={mark.opacity}
            strokeDasharray={mark.dash}
            data-pattern={mark.pattern}
            style={variables({
              "--_c": mark.color,
              "--_w": mark.width === undefined ? undefined : `${mark.width}px`,
              fill: mark.pattern === undefined ? undefined : `url(#${patternId(id, mark.pattern)})`,
            })}
          />
        );
      })}
    </svg>
  );
});

function PatternDefs({ scene, id }: { scene: ChartScene; id: string }) {
  if (scene.patterns.length === 0) return null;
  return (
    <defs>
      {scene.patterns.map((pattern, i) => (
        <pattern key={i} id={patternId(id, i)} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect
            className="nexa-chart__pattern-fill"
            width="8"
            height="8"
            style={variables({ "--_c": pattern.color })}
          />
          <path className="nexa-chart__pattern-lines" d={CHART_PATTERN_PATHS[pattern.variant]} />
        </pattern>
      ))}
    </defs>
  );
}

function LegendKey({ item, scene, id }: { item: ChartLegendItem; scene: ChartScene; id: string }) {
  const pattern = item.pattern === undefined ? undefined : scene.patterns[item.pattern];
  const style = variables({ "--_c": item.color });
  if (item.kind === "line")
    return (
      <svg className="nexa-chart__key nexa-chart__key--line" viewBox="0 0 24 16" aria-hidden="true">
        <path
          className="nexa-chart__line"
          d={CHART_LEGEND_LINE_PATH}
          strokeDasharray={item.dash}
          style={style}
        />
      </svg>
    );
  return (
    <svg className="nexa-chart__key" viewBox="0 0 16 16" aria-hidden="true">
      {pattern && <PatternDefs scene={{ ...scene, patterns: [pattern] }} id={`${id}${item.id}`} />}
      {item.kind === "box" && item.marker ? (
        <path className="nexa-chart__candle-open" d={item.marker} style={style} />
      ) : item.kind === "dot" ? (
        <path className="nexa-chart__bar" d={item.marker} style={style} />
      ) : (
        <rect
          className="nexa-chart__bar"
          x="2"
          y="2"
          width="12"
          height="12"
          rx="3"
          style={{ ...style, ...(pattern && { fill: `url(#${patternId(`${id}${item.id}`, 0)})` }) }}
        />
      )}
    </svg>
  );
}

function Legend({
  scene,
  onToggle,
  onHighlight,
}: {
  scene: ChartScene;
  onToggle: (id: string) => void;
  onHighlight: (id: string | null) => void;
}) {
  const id = useId();
  if (scene.scale)
    return (
      <div className="nexa-chart__legend nexa-chart__scale" aria-hidden="true">
        <span>{scene.scale.low}</span>
        <span
          className="nexa-chart__scale-bar"
          style={variables({ "--_colors": scene.scale.colors.join(", ") })}
        />
        <span>{scene.scale.high}</span>
      </div>
    );
  return (
    <ul className="nexa-chart__legend">
      {scene.legend.map((item) => {
        const content = (
          <>
            <LegendKey item={item} scene={scene} id={id} />
            {item.label}
          </>
        );
        return (
          <li key={item.id}>
            {item.toggles ? (
              <button
                type="button"
                className="nexa-chart__legend-item"
                aria-pressed={!item.hidden}
                onClick={() => onToggle(item.id)}
                onPointerEnter={() => onHighlight(item.hidden ? null : item.id)}
                onPointerLeave={() => onHighlight(null)}
                onFocus={() => onHighlight(item.hidden ? null : item.id)}
                onBlur={() => onHighlight(null)}
              >
                {content}
              </button>
            ) : (
              <span className="nexa-chart__legend-item">{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ChartTable({ scene, label, visible }: { scene: ChartScene; label: string; visible: boolean }) {
  const rows = getChartTableRows(scene, visible);
  return useMemo(
    () => (
      <table className="nexa-chart__table">
        <caption className="nexa-visually-hidden">{label}</caption>
        <thead>
          <tr>
            {scene.table.head.map((one, i) => (
              <th key={i} scope="col">
                {one}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, k) =>
                k === 0 ? (
                  <th key={k} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={k}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the rows belong to the table of the scene
    [scene.table, label, visible],
  );
}
