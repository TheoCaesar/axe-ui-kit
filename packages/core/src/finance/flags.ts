/**
 * Small flags, drawn by ourselves: Windows has no flag emoji, so there "🇳🇱"
 * is just the letters NL. They are made for the size of a line of text, so
 * coats of arms are left out or are only a dot. A country that isn't in the
 * list gets its two letters. Pass `src` for an image of your own.
 */

export interface FlagShape {
  d: string;
  fill: string;
}
/** The drawing is 36 wide and 24 high. */
export const FLAG_VIEW_BOX = "0 0 36 24";
export const FLAG_CLASS = "nexa-flag";
export const FLAG_SHAPES = ["rectangle", "circle", "square"] as const;
export type FlagShapeName = (typeof FLAG_SHAPES)[number];
export const FLAG_SIZES = ["sm", "md", "lg", "xl"] as const;
export type FlagSize = (typeof FLAG_SIZES)[number];
export interface FlagOptions {
  size?: FlagSize;
  shape?: FlagShapeName;
  /** A thin line around it, for a flag with white on a white page. */
  bordered?: boolean;
}

export function getFlagClassName({ size = "md", shape = "rectangle", bordered }: FlagOptions = {}): string {
  return [
    FLAG_CLASS,
    `${FLAG_CLASS}--${size}`,
    `${FLAG_CLASS}--${shape}`,
    ...(bordered ? [`${FLAG_CLASS}--bordered`] : []),
  ].join(" ");
}

const W = 36;
const H = 24;
const n = (value: number) => Number(value.toFixed(2));
const poly = (fill: string, ...points: number[]): FlagShape => ({
  fill,
  d: `M${points.map(n).join(" ")}z`,
});
const rect = (fill: string, x: number, y: number, w: number, h: number) =>
  poly(fill, x, y, x + w, y, x + w, y + h, x, y + h);
const circle = (fill: string, x: number, y: number, r: number): FlagShape => ({
  fill,
  d: `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`,
});
/** A thick line. */
const line = (fill: string, x1: number, y1: number, x2: number, y2: number, width: number) => {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [dx, dy] = [((y2 - y1) / length) * (width / 2), ((x1 - x2) / length) * (width / 2)];
  return poly(fill, x1 + dx, y1 + dy, x2 + dx, y2 + dy, x2 - dx, y2 - dy, x1 - dx, y1 - dy);
};
/** `turn` in degrees; 0 has a point at the top. */
const star = (fill: string, x: number, y: number, r: number, points = 5, inner = 0.382, turn = 0) => {
  const at: number[] = [];
  for (let i = 0; i < points * 2; i++) {
    const angle = (Math.PI * i) / points + (turn * Math.PI) / 180;
    const radius = i % 2 ? r * inner : r;
    at.push(x + Math.sin(angle) * radius, y - Math.cos(angle) * radius);
  }
  return poly(fill, ...at);
};
type Stripe = string | readonly [string, number];
const stripes = (vertical: boolean, list: readonly Stripe[]) => {
  const all = list.map((one) => (typeof one === "string" ? ([one, 1] as const) : one));
  const total = all.reduce((sum, [, size]) => sum + size, 0);
  let at = 0;
  return all.map(([fill, size]) => {
    const start = at;
    at += size;
    const length = ((vertical ? W : H) * size) / total;
    const from = ((vertical ? W : H) * start) / total;
    return vertical ? rect(fill, from, 0, length, H) : rect(fill, 0, from, W, length);
  });
};
/** Lying stripes, from top to bottom. */
const h = (...list: Stripe[]) => stripes(false, list);
/** Standing stripes, from left to right. */
const v = (...list: Stripe[]) => stripes(true, list);
const triangle = (fill: string, x: number) => poly(fill, 0, 0, x, H / 2, 0, H);
const nordic = (field: string, cross: string, inner?: string) => [
  rect(field, 0, 0, W, H),
  rect(cross, 10, 0, 5, H),
  rect(cross, 0, 9.5, W, 5),
  ...(inner ? [rect(inner, 11.25, 0, 2.5, H), rect(inner, 0, 10.75, W, 2.5)] : []),
];
/** A moon: a circle with a smaller one over it. */
const moon = (fill: string, field: string, x: number, y: number, r: number, shift = 0.25) => [
  circle(fill, x, y, r),
  circle(field, x + r * shift, y, r * 0.8),
];
/** The flag of the United Kingdom, also for the corner of others. */
const union = (w: number, height: number, blue = "#012169") => [
  rect(blue, 0, 0, w, height),
  line("#fff", 0, 0, w, height, height / 5),
  line("#fff", 0, height, w, 0, height / 5),
  line("#c8102e", 0, 0, w, height, height / 14),
  line("#c8102e", 0, height, w, 0, height / 14),
  rect("#fff", w / 2 - height / 6, 0, height / 3, height),
  rect("#fff", 0, height / 3, w, height / 3),
  rect("#c8102e", w / 2 - height / 10, 0, height / 5, height),
  rect("#c8102e", 0, height * 0.4, w, height / 5),
];

const [white, black] = ["#fff", "#111"];
const FLAGS: Record<string, () => FlagShape[]> = {
  // Europe
  AT: () => h("#ed2939", white, "#ed2939"),
  BE: () => v(black, "#fdda24", "#ef3340"),
  BG: () => h(white, "#00966e", "#d62612"),
  CH: () => [rect("#da291c", 0, 0, W, H), rect(white, 15.75, 5, 4.5, 14), rect(white, 11, 9.75, 14, 4.5)],
  CY: () => [
    rect(white, 0, 0, W, H),
    poly("#d57800", 9, 11, 14, 9, 20, 8.5, 27, 5, 23, 10.5, 24, 12, 18, 14.5, 12, 14),
    line("#4e5b31", 12, 17, 17.5, 19, 1.2),
    line("#4e5b31", 24, 17, 18.5, 19, 1.2),
  ],
  CZ: () => [...h(white, "#d7141a"), triangle("#11457e", 18)],
  DE: () => h(black, "#d00", "#ffce00"),
  DK: () => nordic("#c8102e", white),
  EE: () => h("#0072ce", black, white),
  ES: () => [...h("#aa151b", ["#f1bf00", 2], "#aa151b"), rect("#aa151b", 8, 9.5, 4, 5)],
  EU: () => [
    rect("#039", 0, 0, W, H),
    ...Array.from({ length: 12 }, (_, i) =>
      star("#fc0", 18 + Math.sin((i * Math.PI) / 6) * 8, 12 - Math.cos((i * Math.PI) / 6) * 8, 1.5),
    ),
  ],
  FI: () => nordic(white, "#002f6c"),
  FR: () => v("#0055a4", white, "#ef4135"),
  GB: () => union(W, H),
  GR: () => [
    ...h(...Array.from({ length: 9 }, (_, i) => (i % 2 ? white : "#0d5eaf"))),
    rect("#0d5eaf", 0, 0, 13.33, 13.33),
    rect(white, 5.33, 0, 2.67, 13.33),
    rect(white, 0, 5.33, 13.33, 2.67),
  ],
  HR: () => [
    ...h("#f00", white, "#171796"),
    rect("#f00", 14, 6, 8, 9),
    ...[0, 1, 2, 3].flatMap((i) => [0, 1].map((k) => rect(white, 14 + i * 2, 6 + k * 4 + (i % 2) * 2, 2, 2))),
  ],
  HU: () => h("#ce2939", white, "#477050"),
  IE: () => v("#169b62", white, "#ff883e"),
  IS: () => nordic("#02529c", white, "#dc1e35"),
  IT: () => v("#009246", white, "#ce2b37"),
  LT: () => h("#fdb913", "#006a44", "#c1272d"),
  LU: () => h("#ed2939", white, "#00a1de"),
  LV: () => h(["#9e3039", 2], white, ["#9e3039", 2]),
  MT: () => v(white, "#cf142b"),
  NL: () => h("#ae1c28", white, "#21468b"),
  NO: () => nordic("#ba0c2f", white, "#00205b"),
  PL: () => h(white, "#dc143c"),
  PT: () => [
    ...v(["#060", 2], ["#f00", 3]),
    circle("#ff0", 14.4, 12, 4.5),
    rect("#f00", 12.6, 9.8, 3.6, 4.4),
  ],
  RO: () => v("#002b7f", "#fcd116", "#ce1126"),
  RU: () => h(white, "#0039a6", "#d52b1e"),
  SE: () => nordic("#006aa7", "#fecc02"),
  SI: () => [
    ...h(white, "#005da4", "#ed1c24"),
    poly("#005da4", 6, 5, 12, 5, 12, 10, 9, 13, 6, 10),
    poly(white, 7, 10.5, 9, 7.5, 11, 10.5, 9, 12.5),
  ],
  SK: () => [
    ...h(white, "#0b4ea2", "#ee1c25"),
    poly(white, 6, 5.5, 16, 5.5, 16, 14, 11, 19, 6, 14),
    poly("#ee1c25", 7, 6.5, 15, 6.5, 15, 13.6, 11, 17.6, 7, 13.6),
    rect(white, 10.4, 7.5, 1.2, 8),
    rect(white, 8.8, 9, 4.4, 1.2),
    rect(white, 8.2, 11.4, 5.6, 1.2),
  ],
  TR: () => [
    rect("#e30a17", 0, 0, W, H),
    ...moon(white, "#e30a17", 13, 12, 6),
    star(white, 21.5, 12, 3, 5, 0.382, -90),
  ],
  UA: () => h("#0057b7", "#ffd700"),

  // Africa
  BF: () => [...h("#ef2b2d", "#009e49"), star("#fcd116", 18, 12, 4.5)],
  BJ: () => [...h("#fcd116", "#e8112d"), rect("#008751", 0, 0, 14.4, H)],
  CD: () => [
    rect("#007fff", 0, 0, W, H),
    line("#f7d618", 0, 24, 36, 0, 7.5),
    line("#ce1021", 0, 24, 36, 0, 5),
    star("#f7d618", 7, 6, 4.5),
  ],
  CG: () => [
    rect("#fbde4a", 0, 0, W, H),
    poly("#009543", 0, 0, 24, 0, 0, 24),
    poly("#dc241f", 36, 0, 36, 24, 12, 24),
  ],
  CI: () => v("#f77f00", white, "#009e60"),
  CM: () => [...v("#007a5e", "#ce1126", "#fcd116"), star("#fcd116", 18, 12, 4)],
  DZ: () => [
    ...v("#063", white),
    ...moon("#d21034", white, 17, 12, 6),
    star("#d21034", 20.5, 12, 3, 5, 0.382, -90),
  ],
  EG: () => [...h("#ce1126", white, black), poly("#c09300", 16, 9.5, 20, 9.5, 19, 14.5, 17, 14.5)],
  ET: () => [
    ...h("#078930", "#fcdd09", "#da121a"),
    circle("#0f47af", 18, 12, 6),
    star("#fcdd09", 18, 12, 4.6),
    star("#0f47af", 18, 12, 2.6),
  ],
  GA: () => h("#009e60", "#fcd116", "#3a75c4"),
  GH: () => [...h("#ce1126", "#fcd116", "#006b3f"), star(black, 18, 12, 4.4)],
  GM: () => h(["#ce1126", 6], white, ["#0c1c8c", 4], white, ["#3a7728", 6]),
  GN: () => v("#ce1126", "#fcd116", "#009460"),
  KE: () => [
    ...h([black, 6], white, ["#b00", 6], white, ["#060", 6]),
    { fill: "#b00", d: "M18 4c4 4 4 12 0 16c-4-4-4-12 0-16z" },
    { fill: black, d: "M15.3 9c-.7 2-.7 4 0 6c.9-2 .9-4 0-6zM20.7 9c.7 2 .7 4 0 6c-.9-2-.9-4 0-6z" },
    circle(white, 18, 12, 1.4),
  ],
  LR: () => [
    ...h(...Array.from({ length: 11 }, (_, i) => (i % 2 ? white : "#bf0a30"))),
    rect("#002868", 0, 0, 10.9, 10.9),
    star(white, 5.45, 5.6, 4),
  ],
  MA: () => [rect("#c1272d", 0, 0, W, H), star("#006233", 18, 12.4, 6), star("#c1272d", 18, 12.4, 3.4)],
  ML: () => v("#14b53a", "#fcd116", "#ce1126"),
  MU: () => h("#ea2839", "#1a206d", "#ffd500", "#00a551"),
  NE: () => [...h("#e05206", white, "#0db02b"), circle("#e05206", 18, 12, 3)],
  NG: () => v("#008751", white, "#008751"),
  RW: () => [...h(["#00a1de", 2], "#fad201", "#20603d"), star("#e5be01", 28, 6, 4, 12, 0.6)],
  SL: () => h("#1eb53a", white, "#0072c6"),
  SN: () => [...v("#00853f", "#fdef42", "#e31b23"), star("#00853f", 18, 12, 4.2)],
  TD: () => v("#002664", "#fecb00", "#c60c30"),
  TG: () => [
    ...h("#006a4e", "#ffce00", "#006a4e", "#ffce00", "#006a4e"),
    rect("#d21034", 0, 0, 14.4, 14.4),
    star(white, 7.2, 7.6, 5),
  ],
  TN: () => [
    rect("#e70013", 0, 0, W, H),
    circle(white, 18, 12, 6.4),
    ...moon("#e70013", white, 17.6, 12, 4.4),
    star("#e70013", 19.6, 12, 2.4, 5, 0.382, -90),
  ],
  TZ: () => [
    poly("#1eb53a", 0, 0, 36, 0, 0, 24),
    poly("#00a3dd", 36, 0, 36, 24, 0, 24),
    line("#fcd116", 0, 24, 36, 0, 9),
    line(black, 0, 24, 36, 0, 6),
  ],
  UG: () => [
    ...h(black, "#fcdc04", "#d90000", black, "#fcdc04", "#d90000"),
    circle(white, 18, 12, 4.2),
    { fill: black, d: "M17 15l.4-3.2-1.2-1.6 1.6-1.6 1.4 1-.6 1.6 1.4 2.2-1 1.6z" },
  ],
  ZA: () => [
    ...h("#e03c31", "#001489"),
    poly(white, 0, 0, 6, 0, 18, 8, 36, 8, 36, 16, 18, 16, 6, 24, 0, 24),
    poly("#007749", 0, 0, 3, 0, 17, 9.6, 36, 9.6, 36, 14.4, 17, 14.4, 3, 24, 0, 24),
    poly("#ffb81c", 0, 4, 12, 12, 0, 20),
    poly(black, 0, 6.2, 8.7, 12, 0, 17.8),
  ],
  ZM: () => [
    rect("#198a00", 0, 0, W, H),
    rect("#de2010", 24, 9, 4, 15),
    rect(black, 28, 9, 4, 15),
    rect("#ef7d00", 32, 9, 4, 15),
    poly("#ef7d00", 25, 4, 30, 5, 35, 4, 31, 7, 29, 7),
  ],

  // The Americas
  AR: () => [...h("#74acdf", white, "#74acdf"), star("#f6b40e", 18, 12, 3.2, 12, 0.6)],
  BR: () => [
    rect("#009739", 0, 0, W, H),
    poly("#fedd00", 18, 2.6, 33, 12, 18, 21.4, 3, 12),
    circle("#012169", 18, 12, 5),
    { fill: white, d: "M13.2 10.8c3.4-.5 6.9 .5 9.5 3l-.4.9c-2.6-2.4-5.7-3.3-9.3-2.8z" },
  ],
  CA: () => [
    ...v("#d80621", [white, 2], "#d80621"),
    {
      fill: "#d80621",
      d: "M18 4.5l1.5 2.8 1.7-.9-.8 4.2 2.2-2.2.4 1.2 2.4-.4-.9 2.5 1 .6-3.9 3.2.4 1.4-3.6-.5v3.6h-.8v-3.6l-3.6.5.4-1.4-3.9-3.2 1-.6-.9-2.5 2.4.4.4-1.2 2.2 2.2-.8-4.2 1.7.9z",
    },
  ],
  CL: () => [...h(white, "#d52b1e"), rect("#0039a6", 0, 0, 12, 12), star(white, 6, 6, 3.4)],
  CO: () => h(["#fcd116", 2], "#003893", "#ce1126"),
  JM: () => [
    rect("#009b3a", 0, 0, W, H),
    poly(black, 0, 0, 18, 12, 0, 24),
    poly(black, 36, 0, 18, 12, 36, 24),
    line("#fed100", 0, 0, 36, 24, 4),
    line("#fed100", 0, 24, 36, 0, 4),
  ],
  MX: () => [
    ...v("#006847", white, "#ce1126"),
    circle("#8c6a3a", 18, 12, 2.6),
    circle("#006847", 18, 13.2, 1.3),
  ],
  PE: () => v("#d91023", white, "#d91023"),
  US: () => [
    ...h(...Array.from({ length: 13 }, (_, i) => (i % 2 ? white : "#b22234"))),
    rect("#3c3b6e", 0, 0, 15, 12.92),
    ...[2, 5, 8, 11].flatMap((y, row) =>
      (row % 2 ? [3.2, 6.1, 9, 11.9] : [1.8, 4.7, 7.6, 10.5, 13.3]).map((x) => star(white, x, y, 1.1)),
    ),
  ],

  // Asia and Oceania
  AE: () => [...h("#00732f", white, black), rect("#f00", 0, 0, 9, H)],
  AU: () => [
    rect("#012169", 0, 0, W, H),
    ...union(18, 12),
    star(white, 9, 18, 3, 7, 0.45),
    star(white, 27, 4, 1.6, 7, 0.45),
    star(white, 31.4, 9.4, 1.6, 7, 0.45),
    star(white, 27, 20, 1.6, 7, 0.45),
    star(white, 22.8, 11, 1.6, 7, 0.45),
    star(white, 28.6, 13, 1),
  ],
  BD: () => [rect("#006a4e", 0, 0, W, H), circle("#f42a41", 16.2, 12, 7)],
  BH: () => [
    rect("#ce1126", 0, 0, W, H),
    poly(
      white,
      0,
      0,
      10,
      0,
      15,
      2.4,
      10,
      4.8,
      15,
      7.2,
      10,
      9.6,
      15,
      12,
      10,
      14.4,
      15,
      16.8,
      10,
      19.2,
      15,
      21.6,
      10,
      24,
      0,
      24,
    ),
  ],
  CN: () => [
    rect("#ee1c25", 0, 0, W, H),
    star("#ff0", 7, 7, 4),
    ...(
      [
        [13, 2.8, 20],
        [15.6, 5.4, 40],
        [15.6, 9, 0],
        [13, 11.6, 20],
      ] as const
    ).map(([x, y, turn]) => star("#ff0", x, y, 1.4, 5, 0.382, turn)),
  ],
  HK: () => [
    rect("#ee1c25", 0, 0, W, H),
    ...[0, 1, 2, 3, 4].map((i) =>
      circle(white, 18 + Math.sin((i * Math.PI * 2) / 5) * 4, 12 - Math.cos((i * Math.PI * 2) / 5) * 4, 2.2),
    ),
  ],
  ID: () => h("#ce1126", white),
  IL: () => [
    rect(white, 0, 0, W, H),
    rect("#0038b8", 0, 2.5, W, 3.2),
    rect("#0038b8", 0, 18.3, W, 3.2),
    ...[0, 180].flatMap((turn) =>
      [0, 120, 240].map((from) => {
        const at = (deg: number) => {
          const angle = ((deg + turn) * Math.PI) / 180;
          return [18 + Math.sin(angle) * 4.6, 12 - Math.cos(angle) * 4.6] as const;
        };
        return line("#0038b8", ...at(from), ...at(from + 120), 0.9);
      }),
    ),
  ],
  IN: () => [
    ...h("#f93", white, "#128807"),
    circle("#008", 18, 12, 3.4),
    circle(white, 18, 12, 2.7),
    star("#008", 18, 12, 2.7, 12, 0.25),
  ],
  JO: () => [...h(black, white, "#007a3d"), triangle("#ce1126", 18), star(white, 6, 12, 1.8, 7, 0.45)],
  JP: () => [rect(white, 0, 0, W, H), circle("#bc002d", 18, 12, 7.2)],
  KR: () => [
    rect(white, 0, 0, W, H),
    circle("#0047a0", 18, 12, 6),
    { fill: "#cd2e3a", d: "M13 8.7a6 6 0 0 1 10 6.6a3 3 0 0 1-5-3.3a3 3 0 0 0-5-3.3z" },
    ...[-1.6, 0, 1.6].flatMap((shift) => [
      line(black, 6 + shift * 0.83, 7.8 - shift * -0.55, 9 + shift * 0.83, 3.3 + shift * 0.55, 0.9),
      line(black, 27 + shift * 0.83, 20.7 + shift * 0.55, 30 + shift * 0.83, 16.2 + shift * 0.55, 0.9),
      line(black, 27 + shift * 0.83, 3.3 - shift * 0.55, 30 + shift * 0.83, 7.8 - shift * 0.55, 0.9),
      line(black, 6 + shift * 0.83, 16.2 - shift * 0.55, 9 + shift * 0.83, 20.7 - shift * 0.55, 0.9),
    ]),
  ],
  KW: () => [...h("#007a3d", white, "#ce1126"), poly(black, 0, 0, 9, 8, 9, 16, 0, 24)],
  MY: () => [
    ...h(...Array.from({ length: 14 }, (_, i) => (i % 2 ? white : "#c00"))),
    rect("#006", 0, 0, 18, 13.71),
    ...moon("#fc0", "#006", 7, 6.85, 4.6),
    star("#fc0", 12, 6.85, 3.2, 14, 0.5),
  ],
  NZ: () => [
    rect("#00247d", 0, 0, W, H),
    ...union(18, 12, "#00247d"),
    ...(
      [
        [27, 5, 1.8],
        [31.2, 10, 1.6],
        [23.2, 11, 1.8],
        [27, 19.5, 2.1],
      ] as const
    ).flatMap(([x, y, r]) => [star(white, x, y, r), star("#cc142b", x, y, r * 0.68)]),
  ],
  PH: () => [
    ...h("#0038a8", "#ce1126"),
    triangle(white, 20),
    star("#fcd116", 6.6, 12, 4, 8, 0.5),
    star("#fcd116", 2, 3.8, 1.3),
    star("#fcd116", 2, 20.2, 1.3),
    star("#fcd116", 16.5, 12, 1.3, 5, 0.382, 90),
  ],
  PK: () => [
    rect("#01411c", 0, 0, W, H),
    rect(white, 0, 0, 9, H),
    ...moon(white, "#01411c", 21.5, 12.5, 6, 0.28),
    star(white, 25.5, 8.5, 2.2, 5, 0.382, 35),
  ],
  QA: () => [
    rect("#8a1538", 0, 0, W, H),
    poly(
      white,
      0,
      0,
      10,
      0,
      14,
      1.33,
      10,
      2.67,
      14,
      4,
      10,
      5.33,
      14,
      6.67,
      10,
      8,
      14,
      9.33,
      10,
      10.67,
      14,
      12,
      10,
      13.33,
      14,
      14.67,
      10,
      16,
      14,
      17.33,
      10,
      18.67,
      14,
      20,
      10,
      21.33,
      14,
      22.67,
      10,
      24,
      0,
      24,
    ),
  ],
  SG: () => [
    ...h("#ee2536", white),
    ...moon(white, "#ee2536", 7.6, 6, 4.2, 0.35),
    ...[0, 1, 2, 3, 4].map((i) =>
      star(white, 12 + Math.sin((i * Math.PI * 2) / 5) * 2, 6.2 - Math.cos((i * Math.PI * 2) / 5) * 2, 0.9),
    ),
  ],
  TH: () => h("#a51931", white, ["#2d2a4a", 2], white, "#a51931"),
  TW: () => [rect("#fe0000", 0, 0, W, H), rect("#000095", 0, 0, 18, 12), star(white, 9, 6, 4.5, 12, 0.6)],
  VN: () => [rect("#da251d", 0, 0, W, H), star("#ff0", 18, 12.5, 6.5)],
};

/** Codes that have a drawing. */
export const FLAG_COUNTRIES: readonly string[] = Object.keys(FLAGS);

const drawn = new Map<string, FlagShape[] | null>();
/** Null for a country without a drawing. */
export function getFlagShapes(country: string): FlagShape[] | null {
  const code = country.toUpperCase();
  let shapes = drawn.get(code);
  if (shapes === undefined) {
    shapes = FLAGS[code]?.() ?? null;
    drawn.set(code, shapes);
  }
  return shapes;
}
