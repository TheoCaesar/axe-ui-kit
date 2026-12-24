import {
  AVATAR_ICON_PATH,
  cx,
  getAvatarAttributes,
  getAvatarClassName,
  getAvatarGroupClassName,
  getAvatarGroupLayout,
  getAvatarStatusClassName,
  getAvatarView,
  getInitialAvatarImageState,
  resolveAvatarOptions,
  type AvatarGroupOptions,
  type AvatarImageState,
  type AvatarOptions,
} from "@nexa-ui/core";
import {
  Children,
  createContext,
  useContext,
  useState,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

const AvatarGroupContext = createContext<Pick<AvatarOptions, "size" | "shape" | "bordered"> | null>(null);

export interface AvatarProps extends AvatarOptions, Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  /** The person's name: the accessible name, and the source of initials and colour. */
  name?: string;
  /** Image URL. Until it loads (or if it fails) the fallback is shown. */
  src?: string;
  /** Extra props for the <img>, e.g. `srcSet`, `crossOrigin`, `referrerPolicy`. */
  imageProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">;
  /** Overrides the spoken status text ("online" by default for status="online"). */
  statusLabel?: string;
  /** Custom fallback instead of initials and the person icon, e.g. an icon of a team. */
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * A picture of a person, with initials and an icon as fallbacks.
 *
 *   <Avatar name="Ada Lovelace" src="/ada.jpg" status="online" />
 *   <Avatar name="Alan Turing" size="lg" shape="square" />
 */
export function Avatar({
  name,
  src,
  imageProps,
  size,
  shape,
  color,
  status,
  bordered,
  statusLabel,
  className,
  children,
  ref,
  ...rest
}: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const options: AvatarOptions = {
    size: size ?? group?.size,
    shape: shape ?? group?.shape,
    color,
    status,
    bordered: bordered ?? group?.bordered,
  };
  const resolved = resolveAvatarOptions(options);

  // The load state belongs to one src; a new src starts over at "loading".
  const [image, setImage] = useState<{ src?: string; state: AvatarImageState }>({
    src,
    state: getInitialAvatarImageState(src),
  });
  const imageState = image.src === src ? image.state : getInitialAvatarImageState(src);
  const view = getAvatarView(name, imageState);

  return (
    <span
      {...rest}
      {...getAvatarAttributes(name, resolved.status, statusLabel)}
      ref={ref}
      className={cx(getAvatarClassName(options, name), className)}
    >
      {src && imageState !== "error" && (
        <img
          {...imageProps}
          className="nexa-avatar__image"
          src={src}
          alt=""
          hidden={!view.showImage}
          onLoad={() => setImage({ src, state: "loaded" })}
          onError={() => setImage({ src, state: "error" })}
        />
      )}
      {!view.showImage &&
        (children ??
          (view.initials ? (
            <span className="nexa-avatar__initials" aria-hidden="true">
              {view.initials}
            </span>
          ) : (
            <svg className="nexa-avatar__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d={AVATAR_ICON_PATH} />
            </svg>
          )))}
      {resolved.status && <span className={getAvatarStatusClassName(resolved.status)} aria-hidden="true" />}
    </span>
  );
}

export interface AvatarGroupProps extends AvatarGroupOptions, HTMLAttributes<HTMLDivElement> {
  /** Spoken text of the "+N" avatar. Default: "N more". */
  surplusLabel?: (surplus: number) => string;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Overlapping avatars; with `max`, the rest become "+N".
 *
 *   <AvatarGroup max={4} size="sm">
 *     {people.map((p) => <Avatar key={p.id} name={p.name} src={p.photo} />)}
 *   </AvatarGroup>
 */
export function AvatarGroup({
  max,
  spacing,
  size,
  shape,
  bordered,
  surplusLabel = (n) => `${n} more`,
  className,
  children,
  ref,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const layout = getAvatarGroupLayout(items.length, max);
  return (
    <AvatarGroupContext.Provider value={{ size, shape, bordered }}>
      <div {...rest} ref={ref} role="group" className={cx(getAvatarGroupClassName({ spacing }), className)}>
        {items.slice(0, layout.visible)}
        {layout.surplus > 0 && (
          <span
            role="img"
            aria-label={surplusLabel(layout.surplus)}
            className={cx(
              getAvatarClassName({ size, shape, color: "neutral", bordered }),
              "nexa-avatar--surplus",
            )}
          >
            <span aria-hidden="true">+{layout.surplus}</span>
          </span>
        )}
      </div>
    </AvatarGroupContext.Provider>
  );
}
