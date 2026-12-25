import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from "@angular/core";
import {
  TOOLBAR_LABELS,
  TOOLBAR_MORE_ICON_PATH,
  attachToolbar,
  attachToolbarOverflow,
  getToolbarClassName,
  type ButtonGroupOptions,
  type ButtonVariant,
  type ToolbarLabels,
  type ToolbarOptions,
  type ToolbarOrientation,
  type ToolbarOverflow,
  type ToolbarSize,
} from "@nexa-ui/core";
import { NexaButton } from "../button/button";
import { NexaButtonGroup } from "../button-group/button-group";
import { NexaPathIcon } from "../utils/icon";
import { NexaSurface } from "../utils/surface";
import { IN_TOOLBAR } from "./context";

/**
 * Buttons, toggles and fields that belong together. One Tab stop; the arrow keys go through it.
 *
 *   <nexa-toolbar aria-label="Text">
 *     <nexa-toggle-group aria-label="Style" selection="multiple">…</nexa-toggle-group>
 *     <nexa-toolbar-separator />
 *     <button nexaButton>Insert</button>
 *   </nexa-toolbar>
 */
@Component({
  selector: "nexa-toolbar",
  imports: [NexaButton, NexaPathIcon],
  providers: [
    { provide: IN_TOOLBAR, useValue: true },
    { provide: NexaButtonGroup, useFactory: () => ({ options: inject(NexaToolbar).forButtons }) },
  ],
  host: {
    role: "toolbar",
    "[class]": "className()",
    "[attr.aria-orientation]": "orientation()",
  },
  template: `
    <div class="nexa-toolbar__items" #items><ng-content /></div>
    @if (measures()) {
      <!-- Its room stays, or the bar would keep changing its mind about what fits. -->
      <button
        nexaButton
        iconOnly
        class="nexa-toolbar__more"
        [variant]="buttonVariant()"
        [size]="size()"
        [style.visibility]="hidden() > 0 || expanded() ? null : 'hidden'"
        [attr.aria-label]="expanded() ? texts().less : texts().more"
        [attr.aria-expanded]="expanded()"
        (click)="expanded.set(!expanded())"
      >
        <svg nexaPathIcon [d]="morePath" />
      </button>
    }
  `,
})
export class NexaToolbar extends NexaSurface {
  readonly size = input<ToolbarSize>("md");
  readonly orientation = input<ToolbarOrientation>("horizontal");
  /** What happens without enough room: "wrap", "scroll" or "more", a button for the rest. */
  readonly overflow = input<ToolbarOverflow>("wrap");
  /** As wide as what is in it. */
  readonly fit = input(false, { transform: booleanAttribute });
  /** Look of the buttons in it. */
  readonly buttonVariant = input<ButtonVariant>("ghost");
  readonly labels = input<Partial<ToolbarLabels>>();

  /** @internal */
  readonly forButtons = computed<ButtonGroupOptions>(() => ({
    variant: this.buttonVariant(),
    size: this.size(),
  }));
  protected readonly morePath = TOOLBAR_MORE_ICON_PATH;
  protected readonly hidden = signal(0);
  protected readonly expanded = signal(false);
  protected readonly texts = computed(() => ({ ...TOOLBAR_LABELS, ...this.labels() }));
  protected readonly measures = computed(
    () => this.overflow() === "more" && this.orientation() === "horizontal",
  );
  private readonly options = computed<ToolbarOptions>(() => ({
    size: this.size(),
    orientation: this.orientation(),
    overflow: this.overflow(),
    fit: this.fit(),
    variant: this.variant(),
    bordered: this.bordered(),
  }));
  protected readonly className = computed(() => getToolbarClassName(this.options(), this.expanded()));
  private readonly items = viewChild.required<ElementRef<HTMLElement>>("items");

  constructor() {
    super();
    const bar = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() =>
      destroyRef.onDestroy(
        attachToolbar(
          bar,
          () => this.options(),
          () => getComputedStyle(bar).direction === "rtl",
        ),
      ),
    );
    afterRenderEffect((onCleanup) => {
      const items = this.items().nativeElement;
      if (!this.measures() || this.expanded()) return;
      onCleanup(
        attachToolbarOverflow(items, {
          getGap: () => Number.parseFloat(getComputedStyle(items).columnGap) || 0,
          isExpanded: () => false,
          onChange: (count) => this.hidden.set(count),
        }),
      );
    });
  }
}

/** Buttons closer together. Give it an `aria-label`. */
@Directive({ selector: "nexa-toolbar-group", host: { role: "group", class: "nexa-toolbar__group" } })
export class NexaToolbarGroup {}

/** A thin line. */
@Directive({
  selector: "nexa-toolbar-separator",
  host: { role: "separator", class: "nexa-toolbar__separator" },
})
export class NexaToolbarSeparator {}

/** Pushes what follows to the end. */
@Directive({
  selector: "nexa-toolbar-spacer",
  host: { "aria-hidden": "true", class: "nexa-toolbar__spacer" },
})
export class NexaToolbarSpacer {}

/** A short text, such as "3 selected". */
@Directive({ selector: "[nexaToolbarText]", host: { class: "nexa-toolbar__text" } })
export class NexaToolbarText {}

/** Everything needed for a toolbar, for one `imports` entry. */
export const NEXA_TOOLBAR = [
  NexaToolbar,
  NexaToolbarGroup,
  NexaToolbarSeparator,
  NexaToolbarSpacer,
  NexaToolbarText,
] as const;
