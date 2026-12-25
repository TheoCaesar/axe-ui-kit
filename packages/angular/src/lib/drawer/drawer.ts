import {
  Component,
  DOCUMENT,
  Directive,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
} from "@angular/core";
import {
  attachSwipe,
  canStartDrawerSwipe,
  getDialogTriggerAttributes,
  getDrawerClassName,
  getDrawerOverlayClassName,
  getDrawerSide,
  getDrawerSwipeDirection,
  resolveDrawerOptions,
  type DialogOptions,
  type DrawerOptions,
  type DrawerPlacement,
  type DrawerSize,
} from "@nexa-ui/core";
import { FRESH_CONTEXT } from "../utils/fresh-context";
import {
  NexaDialogBase,
  NexaDialogBody,
  NexaDialogDescription,
  NexaDialogFooter,
  NexaDialogTitle,
} from "../dialog/dialog";

/**
 * A dialog on an edge of the screen (a "sheet"). It behaves like NexaDialog and
 * uses the same parts under the name `nexaDrawer…`:
 *
 *   <button nexaButton [nexaDrawerTrigger]="cart">Open cart</button>
 *   <nexa-drawer #cart placement="end" size="sm" (closed)="onClosed($event)">
 *     <h2 nexaDrawerTitle>Your cart</h2>
 *     <div nexaDrawerBody>…</div>
 *     <div nexaDrawerFooter><button nexaButton nexaDrawerClose="paid">Pay</button></div>
 *   </nexa-drawer>
 *
 * `animate.leave` keeps the overlay in the page with the "closing" class until
 * its exit animation has ended.
 */
@Component({
  selector: "nexa-drawer",
  providers: [{ provide: NexaDialogBase, useExisting: forwardRef(() => NexaDrawer) }, FRESH_CONTEXT],
  template: `
    @if (open()) {
      <div
        #overlay
        animate.leave="nexa-drawer-overlay--closing"
        [class]="overlayClassName()"
        (pointerdown)="onOverlayPointerDown($event)"
        (click)="onOverlayClick($event)"
      >
        <div
          #panel
          [class]="panelClassName()"
          [id]="attrs().id"
          [attr.role]="attrs().role"
          [attr.tabindex]="attrs().tabIndex"
          [attr.aria-modal]="attrs()['aria-modal'] ?? null"
          [attr.aria-labelledby]="attrs()['aria-labelledby'] ?? null"
          [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
          [attr.aria-label]="ariaLabel() ?? null"
          [attr.data-state]="attrs()['data-state']"
        >
          @if (handleVisible()) {
            <span class="nexa-drawer__handle" aria-hidden="true"></span>
          }
          @if (showCloseButton()) {
            <button
              #closeButton
              type="button"
              class="nexa-dialog__close"
              [attr.aria-label]="closeLabel()"
              (click)="close()"
            >
              <span aria-hidden="true">×</span>
            </button>
          }
          <ng-content />
        </div>
      </div>
    }
  `,
})
export class NexaDrawer extends NexaDialogBase {
  /** The edge. "start" and "end" follow the reading direction. */
  readonly placement = input<DrawerPlacement>();
  /** Width of side drawers, largest height of top and bottom ones. */
  readonly size = input<DrawerSize>();
  /** Swipe the drawer towards its edge to close it. */
  readonly swipeToClose = input(true, { transform: booleanAttribute });
  /** Shows a grab handle. Default: only for bottom drawers that can be swiped. */
  readonly showHandle = input<boolean>();

  private readonly root = inject(DOCUMENT).documentElement;
  private readonly drawerOptions = computed<DrawerOptions>(() => ({
    placement: this.placement(),
    size: this.size(),
    swipeToClose: this.swipeToClose(),
    showHandle: this.showHandle(),
    modal: this.modal(),
  }));
  protected readonly handleVisible = computed(() => resolveDrawerOptions(this.drawerOptions()).showHandle);

  protected readonly options = computed<DialogOptions>(() => ({
    role: this.dialogRole(),
    modal: this.modal(),
    closeOnEscape: this.closeOnEscape(),
    closeOnBackdropClick: this.closeOnBackdropClick(),
  }));
  protected readonly overlayClassName = computed(() =>
    getDrawerOverlayClassName(this.drawerOptions(), this.root.dir),
  );
  protected readonly panelClassName = computed(() => getDrawerClassName(this.drawerOptions(), this.root.dir));

  protected override onActivate(panel: HTMLElement): () => void {
    return attachSwipe(panel, {
      getDirection: () => {
        const { placement } = resolveDrawerOptions(this.drawerOptions());
        return getDrawerSwipeDirection(getDrawerSide(placement, this.root.dir));
      },
      canStart: (event) => canStartDrawerSwipe(this.drawerOptions(), event, this.root.dir),
      onDismiss: () => this.close(),
    });
  }
}

/** Opens/closes the given drawer on click: `<button nexaButton [nexaDrawerTrigger]="drawer">`. */
@Directive({
  selector: "[nexaDrawerTrigger]",
  host: {
    "(click)": "drawer().toggle()",
    "[attr.aria-haspopup]": "attrs()['aria-haspopup']",
    "[attr.aria-expanded]": "attrs()['aria-expanded']",
    "[attr.aria-controls]": "attrs()['aria-controls'] ?? null",
  },
})
export class NexaDrawerTrigger {
  readonly drawer = input.required<NexaDrawer>({ alias: "nexaDrawerTrigger" });
  protected readonly attrs = computed(() =>
    getDialogTriggerAttributes(this.drawer().open(), this.drawer().ids),
  );
}

/** Closes the surrounding drawer; the value is emitted through `(closed)`. `closeAll` also closes what it is nested in. */
@Directive({ selector: "[nexaDrawerClose]", host: { "(click)": "onClick()" } })
export class NexaDrawerClose {
  private readonly drawer = inject(NexaDrawer);
  readonly result = input<unknown>(undefined, { alias: "nexaDrawerClose" });
  readonly closeAll = input(false, { transform: booleanAttribute });

  protected onClick(): void {
    if (this.closeAll()) this.drawer.closeAll(this.result());
    else this.drawer.close(this.result());
  }
}

/** Everything needed for drawers, for one `imports` entry. */
export const NEXA_DRAWER = [
  NexaDrawer,
  NexaDrawerTrigger,
  NexaDrawerClose,
  NexaDialogTitle,
  NexaDialogDescription,
  NexaDialogBody,
  NexaDialogFooter,
] as const;
