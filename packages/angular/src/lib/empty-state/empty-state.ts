import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  contentChild,
  input,
  numberAttribute,
} from "@angular/core";
import {
  EMPTY_STATE_ICON_PATHS,
  getEmptyStateAttributes,
  getEmptyStateClassName,
  getEmptyStateHeadingAttributes,
  resolveEmptyStateOptions,
  type EmptyStateAlign,
  type EmptyStateHeadingLevel,
  type EmptyStateKind,
  type EmptyStateOptions,
  type EmptyStateSize,
  type EmptyStateVariant,
} from "@nexa-ui/core";

/** Your own icon or picture in place of the default one: `<svg nexaEmptyStateIcon …>`. */
@Directive({ selector: "[nexaEmptyStateIcon]" })
export class NexaEmptyStateIcon {}

/** A button to do something about it: `<button nexaButton nexaEmptyStateAction>New project</button>`. */
@Directive({ selector: "[nexaEmptyStateAction]" })
export class NexaEmptyStateAction {}

/**
 * Shown where there is nothing to show yet. Its content is the description.
 *
 *   <nexa-empty-state emptyTitle="No projects yet">
 *     Projects keep your files and people together.
 *     <button nexaButton nexaEmptyStateAction>New project</button>
 *   </nexa-empty-state>
 *   <nexa-empty-state kind="search" emptyTitle="Nothing found" announce>Try another word.</nexa-empty-state>
 */
@Component({
  selector: "nexa-empty-state",
  host: { "[class]": "className()", "[attr.role]": "role()" },
  template: `
    @if (customIcon()) {
      <div class="nexa-empty-state__icon" aria-hidden="true">
        <ng-content select="[nexaEmptyStateIcon]" />
      </div>
    } @else if (!hideIcon()) {
      <div class="nexa-empty-state__icon nexa-empty-state__icon--default" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path [attr.d]="iconPath()" />
        </svg>
      </div>
    }
    @if (emptyTitle()) {
      <div
        class="nexa-empty-state__title"
        [attr.role]="heading().role"
        [attr.aria-level]="heading()['aria-level']"
      >
        {{ emptyTitle() }}
      </div>
    }
    <div class="nexa-empty-state__description"><ng-content /></div>
    <div class="nexa-empty-state__actions"><ng-content select="[nexaEmptyStateAction]" /></div>
  `,
})
export class NexaEmptyState {
  /** What is going on, in a few words. (Not "title", which the browser would show as a tooltip.) */
  readonly emptyTitle = input<string>();
  readonly kind = input<EmptyStateKind>();
  readonly variant = input<EmptyStateVariant>();
  readonly size = input<EmptyStateSize>();
  readonly align = input<EmptyStateAlign>();
  readonly headingLevel = input<EmptyStateHeadingLevel, unknown>(3, {
    transform: (v: unknown) => numberAttribute(v, 3) as EmptyStateHeadingLevel,
  });
  readonly announce = input(false, { transform: booleanAttribute });
  /** Leaves out the icon. */
  readonly hideIcon = input(false, { transform: booleanAttribute });

  protected readonly customIcon = contentChild(NexaEmptyStateIcon);
  private readonly options = computed<EmptyStateOptions>(() => ({
    kind: this.kind(),
    variant: this.variant(),
    size: this.size(),
    align: this.align(),
    headingLevel: this.headingLevel(),
    announce: this.announce(),
  }));
  protected readonly className = computed(() => getEmptyStateClassName(this.options()));
  protected readonly role = computed(() => getEmptyStateAttributes(this.options()).role ?? null);
  protected readonly heading = computed(() => getEmptyStateHeadingAttributes(this.options()));
  protected readonly iconPath = computed(
    () => EMPTY_STATE_ICON_PATHS[resolveEmptyStateOptions(this.options()).kind],
  );
}

/** Everything needed for an empty state, for one `imports` entry. */
export const NEXA_EMPTY_STATE = [NexaEmptyState, NexaEmptyStateIcon, NexaEmptyStateAction] as const;
