/**
 * Phone numbers per country. Calling codes from the ITU list; the groups are
 * how a mobile number is usually written there.
 */

/** Country and calling code. For a code that is shared, the main country comes first. */
const CODES =
  "US1 CA1 RU7 KZ7 EG20 ZA27 GR30 NL31 BE32 FR33 ES34 HU36 IT39 RO40 CH41 AT43 GB44 DK45 SE46 NO47 PL48 DE49 PE51 MX52 CU53 " +
  "AR54 BR55 CL56 CO57 VE58 MY60 AU61 ID62 PH63 NZ64 SG65 TH66 JP81 KR82 VN84 CN86 TR90 IN91 PK92 AF93 LK94 MM95 IR98 " +
  "SS211 MA212 DZ213 TN216 LY218 GM220 SN221 MR222 ML223 GN224 CI225 BF226 NE227 TG228 BJ229 MU230 LR231 SL232 GH233 " +
  "NG234 TD235 CF236 CM237 CV238 ST239 GQ240 GA241 CG242 CD243 AO244 GW245 SC248 SD249 RW250 ET251 SO252 DJ253 KE254 " +
  "TZ255 UG256 BI257 MZ258 ZM260 MG261 RE262 ZW263 NA264 MW265 LS266 BW267 SZ268 KM269 ER291 AW297 FO298 GL299 GI350 " +
  "PT351 LU352 IE353 IS354 AL355 MT356 CY357 FI358 BG359 LT370 LV371 EE372 MD373 AM374 BY375 AD376 MC377 SM378 UA380 " +
  "RS381 ME382 XK383 HR385 SI386 BA387 MK389 CZ420 SK421 LI423 FK500 BZ501 GT502 SV503 HN504 NI505 CR506 PA507 HT509 " +
  "GP590 BO591 GY592 EC593 GF594 PY595 MQ596 SR597 UY598 CW599 TL670 BN673 NR674 PG675 TO676 SB677 VU678 FJ679 PW680 " +
  "CK682 WS685 KI686 NC687 TV688 PF689 FM691 MH692 KP850 HK852 MO853 KH855 LA856 BD880 TW886 MV960 LB961 JO962 SY963 " +
  "IQ964 KW965 SA966 YE967 OM968 PS970 AE971 IL972 BH973 QA974 BT975 MN976 NP977 TJ992 TM993 AZ994 GE995 KG996 UZ998 " +
  "BS1242 BB1246 AI1264 AG1268 VG1284 VI1340 KY1345 BM1441 GD1473 TC1649 MS1664 GU1671 AS1684 SX1721 LC1758 " +
  "DM1767 VC1784 PR1 DO1 JM1 TT1868 KN1869";

export const PHONE_CODES: Readonly<Record<string, string>> = Object.fromEntries(
  CODES.split(" ").map((one) => [one.slice(0, 2), one.slice(2)]),
);
export const PHONE_COUNTRIES: readonly string[] = Object.keys(PHONE_CODES);

/** Area codes with a country of their own, next to the ones in the list. */
export const EXTRA_CODES: Readonly<Record<string, string>> = {
  // These have more than one, so for them the area code is a part of the number.
  "1787": "PR",
  "1939": "PR",
  "1809": "DO",
  "1829": "DO",
  "1849": "DO",
  "1876": "JM",
  "1658": "JM",
  ...Object.fromEntries(
    (
      "204 226 236 249 250 257 263 289 306 343 354 365 367 368 382 403 416 418 428 431 437 438 450 468 474 506 514 519 " +
      "548 579 581 584 587 604 613 639 647 672 683 705 709 742 753 778 780 782 807 819 825 867 873 879 902 905"
    )
      .split(" ")
      .map((area) => [`1${area}`, "CA"]),
  ),
  "76": "KZ",
  "77": "KZ",
};

export interface PhoneRule {
  /** Digits per group. The last one repeats when a number is longer. */
  groups: readonly number[];
  /** Shortest and longest number, without the 0 in front. */
  min: number;
  max: number;
}
const rule = (groups: string, min?: number, max?: number): PhoneRule => {
  const list = [...groups].map(Number);
  const total = list.reduce((a, b) => a + b);
  return { groups: list, min: min ?? total, max: max ?? total };
};
export const PHONE_RULES: Readonly<Record<string, PhoneRule>> = {
  US: rule("334"),
  CA: rule("334"),
  NL: rule("12222"),
  BE: rule("3222", 8),
  FR: rule("12222"),
  LU: rule("333", 5, 11),
  DE: rule("344", 5, 13),
  AT: rule("334", 5, 13),
  CH: rule("2322"),
  GB: rule("46", 9),
  IE: rule("234", 7),
  ES: rule("333"),
  PT: rule("333"),
  IT: rule("334", 6, 12),
  DK: rule("2222"),
  NO: rule("323"),
  SE: rule("2322", 7),
  FI: rule("234", 5, 12),
  PL: rule("333"),
  CZ: rule("333"),
  SK: rule("333"),
  HU: rule("234", 8),
  GR: rule("334"),
  RO: rule("333"),
  BG: rule("234", 7),
  HR: rule("234", 8),
  UA: rule("2322"),
  RU: rule("3322"),
  KZ: rule("3322"),
  TR: rule("3322"),
  IN: rule("55"),
  PK: rule("37", 9),
  BD: rule("46", 8),
  CN: rule("344", 7),
  JP: rule("244", 9),
  KR: rule("244", 8),
  HK: rule("44"),
  TW: rule("333", 8),
  SG: rule("44"),
  MY: rule("234", 8, 10),
  ID: rule("344", 8, 12),
  PH: rule("334", 8),
  TH: rule("234", 8),
  VN: rule("234"),
  AU: rule("333"),
  NZ: rule("234", 8, 10),
  ZA: rule("234"),
  NG: rule("334", 8),
  KE: rule("333"),
  GH: rule("234"),
  EG: rule("334", 8),
  MA: rule("3222"),
  AE: rule("234", 8),
  SA: rule("234"),
  IL: rule("234", 8),
  BR: rule("254", 10),
  MX: rule("244"),
  AR: rule("334", 10, 11),
  CO: rule("334"),
  CL: rule("144"),
  PE: rule("333", 8),
};
export const DEFAULT_PHONE_RULE: PhoneRule = { groups: [3], min: 4, max: 13 };

/** In these countries the 0 in front is part of the number, also from abroad. */
export const KEEPS_ZERO: readonly string[] = ["IT", "SM", "CI", "CG", "GA"];
/** What people dial in front inside the country, when it isn't a 0. */
export const TRUNKS: Readonly<Record<string, string>> = { RU: "8", KZ: "8", HU: "06", US: "1", CA: "1" };
