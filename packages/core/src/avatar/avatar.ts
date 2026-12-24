import { cx } from "../utils/cx";
import { resolveOptions } from "../utils/resolve";

/**
 * Headless Avatar: a picture of a person or thing, with fallbacks.
 *
 * What it shows, in order of preference:
 *   1. the image (`src`), once it has loaded
 *   2. initials from the `name` ("Ada Lovelace" → "AL"), on a colour derived from the name
 *   3. a generic person icon
 *
 * Anatomy:
 *
 *   span.nexa-avatar                    root, role="img" + aria-label (the name), size/shape/colour classes
 *     img.nexa-avatar__image            hidden until loaded; alt="" (the root already has the name)
 *     span.nexa-avatar__initials        or
 *     svg.nexa-avatar__icon             the fallback
 *     span.nexa-avatar__status          optional presence dot (online, away, busy, offline)
 *
 *   div.nexa-avatar-group               a row of overlapping avatars
 *     …avatars
 *     span.nexa-avatar.nexa-avatar--surplus   "+3" for the ones that didn't fit
 */

export const AVATAR_SIZES = ["xs", "sm", "md", "lg", "xl"] as const;
export const AVATAR_SHAPES = ["circle", "square"] as const;
export const AVATAR_COLORS = [
  "neutral",
  "primary",
  "accent",
  "success",
  "warning",
  "danger",
  "info",
] as const;
export const AVATAR_STATUSES = ["online", "away", "busy", "offline"] as const;
export const AVATAR_GROUP_SPACINGS = ["sm", "md", "lg"] as const;

export type AvatarSize = (typeof AVATAR_SIZES)[number];
export type AvatarShape = (typeof AVATAR_SHAPES)[number];
export type AvatarColor = (typeof AVATAR_COLORS)[number];
export type AvatarStatus = (typeof AVATAR_STATUSES)[number];
/** How much avatars in a group overlap. */
export type AvatarGroupSpacing = (typeof AVATAR_GROUP_SPACINGS)[number];
/** Where an image is in its life: no `src`, loading, loaded or failed. */
export type AvatarImageState = "none" | "loading" | "loaded" | "error";

export interface AvatarOptions {
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Background of the initials. "auto" picks one from the name, so a person always gets the same colour. */
  color?: AvatarColor | "auto";
  /** Presence dot. */
  status?: AvatarStatus | null;
  /** A thin line around it, for a place where its colour alone is not enough. */
  bordered?: boolean;
}

export interface ResolvedAvatarOptions {
  size: AvatarSize;
  shape: AvatarShape;
  color: AvatarColor | "auto";
  status: AvatarStatus | null;
  bordered: boolean;
}

export const AVATAR_DEFAULTS: ResolvedAvatarOptions = {
  size: "md",
  shape: "circle",
  color: "auto",
  status: null,
  bordered: false,
};

/** What "auto" picks from. Never change it: people would get another colour. */
const AUTO_COLORS: readonly AvatarColor[] = ["neutral", "primary", "success", "warning", "danger", "info"];

export const AVATAR_CLASS = "nexa-avatar";

export function resolveAvatarOptions(options: AvatarOptions = {}): ResolvedAvatarOptions {
  return resolveOptions(AVATAR_DEFAULTS, options);
}

/**
 * Up to two initials: first letters of the first and last word.
 * "Ada Lovelace" → "AL", "cher" → "C", "  " → "". Works with letters
 * outside the basic Latin range ("Émile Zola" → "ÉZ").
 */
export function getAvatarInitials(name: string | null | undefined, maxLetters = 2): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const first = Array.from(words[0] ?? "")[0] ?? "";
  const last = words.length > 1 ? (Array.from(words[words.length - 1] ?? "")[0] ?? "") : "";
  return (first + (maxLetters > 1 ? last : "")).toUpperCase();
}

/** A colour that is always the same for the same name (a small string hash). */
export function getAvatarColor(
  name: string | null | undefined,
  palette: readonly AvatarColor[] = AUTO_COLORS,
) {
  const text = (name ?? "").trim().toLowerCase();
  if (!text) return palette[0] ?? "neutral";
  let hash = 0;
  for (const char of text) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return palette[hash % palette.length] ?? "neutral";
}

export interface AvatarView {
  /** Show the <img>. Before it loads, the fallback is shown instead. */
  showImage: boolean;
  /** Initials to show, or null for the icon. */
  initials: string | null;
}

/** What to show for a name and image state. */
export function getAvatarView(name: string | null | undefined, imageState: AvatarImageState): AvatarView {
  if (imageState === "loaded") return { showImage: true, initials: null };
  const initials = getAvatarInitials(name);
  return { showImage: false, initials: initials || null };
}

/** The image state to start from for a `src`. */
export function getInitialAvatarImageState(src: string | null | undefined): AvatarImageState {
  return src ? "loading" : "none";
}

export function getAvatarClassName(options: AvatarOptions = {}, name?: string | null): string {
  const o = resolveAvatarOptions(options);
  const color = o.color === "auto" ? getAvatarColor(name) : o.color;
  return cx(
    AVATAR_CLASS,
    `${AVATAR_CLASS}--${o.size}`,
    `${AVATAR_CLASS}--${o.shape}`,
    `${AVATAR_CLASS}--${color}`,
    o.bordered && `${AVATAR_CLASS}--bordered`,
  );
}

export const AVATAR_STATUS_LABELS: Record<AvatarStatus, string> = {
  online: "online",
  away: "away",
  busy: "busy",
  offline: "offline",
};

export interface AvatarAttributes {
  role?: "img";
  "aria-label"?: string;
  "aria-hidden"?: "true";
}

/**
 * The root is one image for screen readers, named after the person (plus the
 * status: "Ada Lovelace, online"). Without a name the avatar is decorative.
 */
export function getAvatarAttributes(
  name: string | null | undefined,
  status?: AvatarStatus | null,
  statusLabel?: string,
): AvatarAttributes {
  const trimmed = name?.trim();
  if (!trimmed) return { "aria-hidden": "true" };
  const label = status ? `${trimmed}, ${statusLabel ?? AVATAR_STATUS_LABELS[status]}` : trimmed;
  return { role: "img", "aria-label": label };
}

export function getAvatarStatusClassName(status: AvatarStatus): string {
  return cx(`${AVATAR_CLASS}__status`, `${AVATAR_CLASS}__status--${status}`);
}

/** Path data of the fallback person icon (24×24 viewBox, filled). */
export const AVATAR_ICON_PATH =
  "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-5.3 0-9 2.7-9 6v2h18v-2c0-3.3-3.7-6-9-6z";

// ---------- AvatarGroup ----------

export interface AvatarGroupOptions {
  /** Most avatars to draw, counting the "+N" one. Default: no limit. */
  max?: number;
  spacing?: AvatarGroupSpacing;
  /** Applied to every avatar in the group. */
  size?: AvatarSize;
  shape?: AvatarShape;
  bordered?: boolean;
}

export const AVATAR_GROUP_CLASS = "nexa-avatar-group";

export function getAvatarGroupClassName(options: AvatarGroupOptions = {}): string {
  return cx(AVATAR_GROUP_CLASS, `${AVATAR_GROUP_CLASS}--${options.spacing ?? "md"}`);
}

export interface AvatarGroupLayout {
  /** How many avatars to show. */
  visible: number;
  /** How many are left over, shown as "+N" (0: no surplus avatar). */
  surplus: number;
}

/**
 * Like MUI, `max` includes the surplus avatar: 6 people with max 4 show 3
 * avatars and "+3". When everybody fits, nobody is hidden.
 */
export function getAvatarGroupLayout(count: number, max?: number | null): AvatarGroupLayout {
  if (max == null || max < 1 || count <= max) return { visible: count, surplus: 0 };
  const visible = Math.max(max - 1, 0);
  return { visible, surplus: count - visible };
}
