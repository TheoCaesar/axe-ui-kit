import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  FAB_ICON_PATH,
  attachFabActions,
  createId,
  getFabClassName,
  getMenuAttributes,
  getMenuClickFocus,
  getMenuIds,
  getMenuItemAttributes,
  getMenuTriggerAttributes,
  getMenuTriggerKeyFocus,
  type FabColor,
  type FabPlacement,
  type FabPosition,
  type FabSize,
  type MenuInitialFocus,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

/** Your own icon in place of the plus: `<svg nexaFabIcon …>`. */
@Directive({ selector: "[nexaFabIcon]" })
export class NexaFabIcon {}

/** One of the actions that open: `<button nexaFabAction (click)="addPhoto()"><svg …/> Photo</button>`. */
@Component({
  selector: "button[nexaFabAction]",
  host: {
    type: "button",
    class: "nexa-fab__action",
    "[attr.role]": "attrs().role",
    "[attr.tabindex]": "attrs().tabIndex",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "(click)": "root.closeAndFocus()",
  },
  template: `<ng-content select="svg" /><span><ng-content /></span>`,
})
export class NexaFabAction {
  readonly disabled = input(false, { transform: booleanAttribute });
  protected readonly root = inject(NexaFloatingActionButton);
  protected readonly attrs = computed(() => getMenuItemAttributes({ disabled: this.disabled() }));

  constructor() {
    // Runs before your own (click), and stops it while the action is off.
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const swallow = (event: Event) => {
      if (!this.disabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    element.addEventListener("click", swallow, { capture: true });
    inject(DestroyRef).onDestroy(() => element.removeEventListener("click", swallow, { capture: true }));
  }
}

/**
 * The main action of a screen, always in reach. With actions in it, it opens those.
 *
 *   <nexa-floating-action-button label="New note" (pressed)="add()" />
 *   <nexa-floating-action-button label="Add">
 *     <button nexaFabAction (click)="addPhoto()">Photo</button>
 *   </nexa-floating-action-button>
 */
@Component({
  selector: "nexa-floating-action-button",
  imports: [NexaPathIcon],
  host: {
    "[class]": "className()",
    "[attr.data-state]": "hasActions() ? (open() ? 'open' : 'closed') : null",
  },
  template: `
    <button
      #button
      type="button"
      class="nexa-fab__button"
      [id]="ids.trigger"
      [disabled]="disabled()"
      [attr.aria-label]="extended() ? null : label()"
      [attr.title]="extended() ? null : label()"
      [attr.aria-haspopup]="hasActions() ? trigger()['aria-haspopup'] : null"
      [attr.aria-expanded]="hasActions() ? trigger()['aria-expanded'] : null"
      [attr.aria-controls]="hasActions() ? (trigger()['aria-controls'] ?? null) : null"
      (click)="onClick($event)"
      (keydown)="onKeyDown($event)"
    >
      <span
        class="nexa-fab__icon"
        aria-hidden="true"
        [attr.data-turn]="hasActions() && !ownIcon() ? '' : null"
      >
        <ng-content select="[nexaFabIcon]" />
        @if (!ownIcon()) {
          <svg nexaPathIcon [d]="iconPath" />
        }
      </span>
      @if (extended()) {
        {{ label() }}
      }
    </button>
    @if (hasActions() && open()) {
      <div
        #menu
        class="nexa-fab__actions"
        [id]="attrs.id"
        [attr.role]="attrs.role"
        [attr.tabindex]="attrs.tabIndex"
        [attr.aria-orientation]="attrs['aria-orientation']"
        [attr.aria-labelledby]="ids.trigger"
        [attr.data-state]="attrs['data-state']"
      >
        <ng-content select="[nexaFabAction]" />
      </div>
    }
  `,
})
export class NexaFloatingActionButton {
  /** What it does. On screen when `extended`, and always for screen readers. */
  readonly label = input.required<string>();
  readonly color = input<FabColor>();
  readonly size = input<FabSize>();
  readonly placement = input<FabPlacement>();
  /** "fixed": a corner of the window. "absolute": of the nearest box with `position: relative`. "static": where you put it. */
  readonly position = input<FabPosition>();
  /** Shows the label next to the icon. */
  readonly extended = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The button itself, not one of the actions. */
  readonly pressed = output<MouseEvent>();

  protected readonly ids = getMenuIds(createId("nexa-fab"));
  protected readonly attrs = getMenuAttributes(this.ids);
  protected readonly iconPath = FAB_ICON_PATH;
  protected readonly ownIcon = contentChild(NexaFabIcon);
  private readonly actions = contentChildren(NexaFabAction);
  protected readonly hasActions = computed(() => this.actions().length > 0);
  protected readonly open = signal<{ focus: MenuInitialFocus } | null>(null);
  protected readonly trigger = computed(() => getMenuTriggerAttributes(this.open() !== null, this.ids));
  protected readonly className = computed(() =>
    getFabClassName({
      color: this.color(),
      size: this.size(),
      placement: this.placement(),
      position: this.position(),
      extended: this.extended(),
    }),
  );
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>("button");
  private readonly menu = viewChild<ElementRef<HTMLElement>>("menu");

  constructor() {
    const doc = inject(DOCUMENT);
    afterRenderEffect((onCleanup) => {
      const [menu, open] = [this.menu()?.nativeElement, this.open()];
      if (!menu || !open) return;
      untracked(() =>
        onCleanup(
          attachFabActions(menu, {
            id: this.ids.menu,
            doc,
            trigger: this.button().nativeElement,
            initialFocus: open.focus,
            onClose: () => this.open.set(null),
          }),
        ),
      );
    });
  }

  protected onClick(event: MouseEvent): void {
    this.pressed.emit(event);
    if (!this.hasActions() || event.defaultPrevented) return;
    this.open.set(this.open() ? null : { focus: getMenuClickFocus(event) });
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const focus = this.hasActions() ? getMenuTriggerKeyFocus(event.key) : null;
    if (!focus) return;
    event.preventDefault();
    this.open.set({ focus });
  }

  /** @internal After one of the actions was pressed. */
  closeAndFocus(): void {
    this.open.set(null);
    this.button().nativeElement.focus();
  }
}

/** Everything in this file, for one `imports` entry. */
export const NEXA_FLOATING_ACTION_BUTTON = [NexaFloatingActionButton, NexaFabAction, NexaFabIcon] as const;
