import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  forwardRef,
  inject,
  input,
  linkedSignal,
} from "@angular/core";
import {
  AVATAR_ICON_PATH,
  getAvatarAttributes,
  getAvatarClassName,
  getAvatarGroupClassName,
  getAvatarGroupLayout,
  getAvatarStatusClassName,
  getAvatarView,
  getInitialAvatarImageState,
  type AvatarColor,
  type AvatarGroupSpacing,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
} from "@nexa-ui/core";

/** Custom fallback content instead of initials and the person icon: `<svg nexaAvatarFallback …>`. */
@Directive({ selector: "[nexaAvatarFallback]" })
export class NexaAvatarFallback {}

/**
 * Overlapping avatars; with `max`, the rest become "+N".
 *
 *   <nexa-avatar-group [max]="4" size="sm" aria-label="Project members">
 *     @for (p of people; track p.id) { <nexa-avatar [name]="p.name" [src]="p.photo" /> }
 *   </nexa-avatar-group>
 */
@Component({
  selector: "nexa-avatar-group",
  host: { "[class]": "className()", role: "group" },
  template: `
    <ng-content />
    @if (layout().surplus > 0) {
      <span role="img" [attr.aria-label]="surplusLabel()(layout().surplus)" [class]="surplusClassName()">
        <span aria-hidden="true">+{{ layout().surplus }}</span>
      </span>
    }
  `,
})
export class NexaAvatarGroup {
  /** Most avatars to draw, counting the "+N" one. */
  readonly max = input<number>();
  readonly spacing = input<AvatarGroupSpacing>();
  /** Applied to every avatar in the group. */
  readonly size = input<AvatarSize>();
  readonly shape = input<AvatarShape>();
  /** A thin line around every avatar in the group. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Spoken text of the "+N" avatar. */
  readonly surplusLabel = input<(surplus: number) => string>((n) => `${n} more`);

  private readonly avatars = contentChildren(forwardRef(() => NexaAvatar));
  protected readonly layout = computed(() => getAvatarGroupLayout(this.avatars().length, this.max()));
  protected readonly className = computed(() => getAvatarGroupClassName({ spacing: this.spacing() }));
  protected readonly surplusClassName = computed(
    () =>
      `${getAvatarClassName({ size: this.size(), shape: this.shape(), color: "neutral", bordered: this.bordered() })} nexa-avatar--surplus`,
  );

  /** @internal True for avatars past the `max`. */
  isHidden(avatar: NexaAvatar): boolean {
    return this.avatars().indexOf(avatar) >= this.layout().visible;
  }
}

/**
 * A picture of a person, with initials and an icon as fallbacks.
 *
 *   <nexa-avatar name="Ada Lovelace" src="/ada.jpg" status="online" />
 *   <nexa-avatar name="Alan Turing" size="lg" shape="square" />
 */
@Component({
  selector: "nexa-avatar",
  host: {
    "[class]": "className()",
    "[attr.role]": "attrs().role ?? null",
    "[attr.aria-label]": "attrs()['aria-label'] ?? null",
    "[attr.aria-hidden]": "attrs()['aria-hidden'] ?? null",
    "[hidden]": "hiddenByGroup()",
  },
  template: `
    @if (src() && imageState() !== "error") {
      <img
        class="nexa-avatar__image"
        alt=""
        [src]="src()"
        [hidden]="!view().showImage"
        [attr.crossorigin]="crossOrigin() ?? null"
        [attr.referrerpolicy]="referrerPolicy() ?? null"
        (load)="imageState.set('loaded')"
        (error)="imageState.set('error')"
      />
    }
    @if (!view().showImage) {
      <ng-content select="[nexaAvatarFallback]" />
      @if (!customFallback()) {
        @if (view().initials) {
          <span class="nexa-avatar__initials" aria-hidden="true">{{ view().initials }}</span>
        } @else {
          <svg class="nexa-avatar__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path [attr.d]="iconPath" />
          </svg>
        }
      }
    }
    @if (status()) {
      <span [class]="statusClassName()" aria-hidden="true"></span>
    }
  `,
})
export class NexaAvatar {
  /** The person's name: the accessible name, and the source of initials and colour. */
  readonly name = input<string>();
  /** Image URL. Until it loads (or if it fails) the fallback is shown. */
  readonly src = input<string>();
  readonly size = input<AvatarSize>();
  readonly shape = input<AvatarShape>();
  readonly color = input<AvatarColor | "auto">();
  readonly status = input<AvatarStatus | null>(null);
  /** A thin line around it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Overrides the spoken status text. */
  readonly statusLabel = input<string>();
  readonly crossOrigin = input<string>();
  readonly referrerPolicy = input<string>();

  private readonly group = inject(NexaAvatarGroup, { optional: true });

  /** Starts over at "loading" whenever `src` changes. */
  protected readonly imageState = linkedSignal(() => getInitialAvatarImageState(this.src()));
  protected readonly view = computed(() => getAvatarView(this.name(), this.imageState()));
  protected readonly customFallback = contentChild(NexaAvatarFallback);
  protected readonly iconPath = AVATAR_ICON_PATH;

  protected readonly className = computed(() =>
    getAvatarClassName(
      {
        size: this.size() ?? this.group?.size(),
        shape: this.shape() ?? this.group?.shape(),
        color: this.color(),
        bordered: this.bordered() || this.group?.bordered(),
      },
      this.name(),
    ),
  );
  protected readonly attrs = computed(() =>
    getAvatarAttributes(this.name(), this.status(), this.statusLabel()),
  );
  protected readonly statusClassName = computed(() => {
    const status = this.status();
    return status ? getAvatarStatusClassName(status) : "";
  });
  protected readonly hiddenByGroup = computed(() => this.group?.isHidden(this) ?? false);
}

/** Everything needed for avatars, for one `imports` entry. */
export const NEXA_AVATAR = [NexaAvatar, NexaAvatarGroup, NexaAvatarFallback] as const;
