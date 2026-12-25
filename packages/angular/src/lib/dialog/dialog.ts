import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  type ElementRef,
  type Signal,
  afterRenderEffect,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  FOCUSABLE_SELECTOR,
  createId,
  dialogStack,
  filterTabbable,
  getDialogAttributes,
  getDialogClassName,
  getDialogIds,
  getDialogOverlayClassName,
  getDialogTriggerAttributes,
  getFocusTrapTarget,
  getInitialFocusTarget,
  isLayerDismissPress,
  isLayerExempt,
  lockScroll,
  shouldCloseOnBackdrop,
  shouldCloseOnEscape,
  type DialogOptions,
  type DialogPlacement,
  type DialogRole,
  type DialogScrollBehavior,
  type DialogSize,
} from "@nexa-ui/core";
import { FRESH_CONTEXT } from "../utils/fresh-context";

/**
 * Everything a dialog does, without its looks: open state, focus, scroll
 * lock, Escape, backdrop and nesting. NexaDialog and NexaDrawer extend it.
 */
@Directive()
export abstract class NexaDialogBase {
  /** "alertdialog" for confirmations. (Not called "role": a static role attribute would also land on the host.) */
  readonly dialogRole = input<DialogRole>();
  readonly modal = input(true, { transform: booleanAttribute });
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  readonly closeOnBackdropClick = input(true, { transform: booleanAttribute });
  readonly showCloseButton = input(true, { transform: booleanAttribute });
  readonly closeLabel = input("Close");
  /** Accessible name when there is no nexaDialogTitle. */
  readonly ariaLabel = input<string>();

  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** Emitted every time the dialog closes, with the value of the `nexaDialogClose` that closed it (if any). */
  readonly closed = output<unknown>();

  /** Ids of the parts; used by the trigger, title and description directives. */
  readonly ids = getDialogIds(createId("nexa-dialog"));

  private readonly titles = signal(0);
  private readonly descriptions = signal(0);
  private readonly document = inject(DOCUMENT);
  /** The dialog this one is declared inside, if any. */
  private readonly parent = inject(NexaDialogBase, { skipSelf: true, optional: true });
  private readonly overlay = viewChild<ElementRef<HTMLDivElement>>("overlay");
  private readonly panel = viewChild<ElementRef<HTMLDivElement>>("panel");
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>("closeButton");
  private pointerDownTarget: EventTarget | null = null;
  private movedOverlay: HTMLElement | null = null;

  /** What the kind of dialog decides; see NexaDialog and NexaDrawer. */
  protected abstract readonly options: Signal<DialogOptions>;
  protected abstract readonly overlayClassName: Signal<string>;
  protected abstract readonly panelClassName: Signal<string>;
  protected readonly attrs = computed(() =>
    getDialogAttributes(this.options(), this.ids, {
      title: this.titles() > 0,
      description: this.descriptions() > 0,
    }),
  );

  constructor() {
    // Runs after Angular has rendered the overlay (open) or removed it (close).
    // The cleanup undoes everything when the dialog closes or is destroyed.
    afterRenderEffect((onCleanup) => {
      const overlay = this.overlay()?.nativeElement;
      const panel = this.panel()?.nativeElement;
      if (!overlay || !panel) return;
      untracked(() => {
        const teardown = this.activate(overlay, panel);
        const extra = this.onActivate?.(panel);
        onCleanup(() => {
          extra?.();
          teardown();
        });
      });
    });
    // On close Angular removes the overlay itself (after its exit animation, if it has one). But if
    // the component is destroyed while open (e.g. a route change), Angular only removes the host.
    inject(DestroyRef).onDestroy(() => this.movedOverlay?.remove());
  }

  show(): void {
    this.open.set(true);
  }

  /** Closes the dialog; `result` is emitted through `(closed)`. */
  close(result?: unknown): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit(result);
  }

  toggle(): void {
    if (this.open()) this.close();
    else this.show();
  }

  /**
   * Closes this dialog and every dialog it is nested in, each emitting
   * `(closed)` with `result`. For a confirmation that should also close the
   * dialog behind it ("Discard changes?" → Discard).
   */
  closeAll(result?: unknown): void {
    this.close(result);
    this.parent?.closeAll(result);
  }

  /** @internal Used by NexaDialogTitle / NexaDialogDescription. */
  register(part: "title" | "description"): () => void {
    const counter = part === "title" ? this.titles : this.descriptions;
    counter.update((n) => n + 1);
    return () => counter.update((n) => n - 1);
  }

  /** Extra setup for an opened dialog; may return its teardown. */
  protected onActivate?(panel: HTMLElement): () => void;

  protected onOverlayPointerDown(event: PointerEvent): void {
    // A press that just closed a menu or popover above this dialog must not close the dialog too.
    this.pointerDownTarget = isLayerDismissPress(event) ? null : event.target;
  }

  protected onOverlayClick(event: MouseEvent): void {
    if (
      shouldCloseOnBackdrop(
        this.options(),
        this.overlay()?.nativeElement,
        this.pointerDownTarget,
        event.target,
      )
    ) {
      this.close();
    }
  }

  /** Sets up a freshly opened dialog. Returns the teardown. */
  private activate(overlay: HTMLElement, panel: HTMLElement): () => void {
    const doc = this.document;
    const view = doc.defaultView;
    const id = this.ids.content;
    const modal = this.modal();
    const previouslyFocused = doc.activeElement as HTMLElement | null;
    const tabbables = () =>
      filterTabbable(Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)));

    // "Portal": move the overlay to <body>. Angular still owns the node and removes it on close.
    doc.body.appendChild(overlay);
    this.movedOverlay = overlay;
    dialogStack.push(id, overlay);
    const { clientWidth } = doc.documentElement;
    const scrollbar = view && clientWidth > 0 ? Math.max(0, view.innerWidth - clientWidth) : 0;
    const unlock = modal ? lockScroll(doc.body, scrollbar) : undefined;

    getInitialFocusTarget<HTMLElement>({
      autofocus: panel.querySelector<HTMLElement>("[data-autofocus],[autofocus]"),
      tabbables: tabbables(),
      avoid: this.closeButton()?.nativeElement,
      fallback: panel,
    }).focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || !dialogStack.isTopmost(id)) return;
      if (shouldCloseOnEscape(event.key, this.options(), true)) {
        event.preventDefault();
        this.close();
      } else if (event.key === "Tab" && modal) {
        const target = getFocusTrapTarget(tabbables(), doc.activeElement, event.shiftKey, panel);
        if (target) {
          event.preventDefault();
          target.focus();
        }
      }
    };
    const onFocusIn = (event: FocusEvent) => {
      if (!modal || !dialogStack.isTopmost(id) || isLayerExempt(event.target)) return;
      if (event.target instanceof Node && !panel.contains(event.target)) (tabbables()[0] ?? panel).focus();
    };
    doc.addEventListener("keydown", onKeyDown);
    doc.addEventListener("focusin", onFocusIn);

    return () => {
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusin", onFocusIn);
      dialogStack.remove(id);
      unlock?.();
      // While an exit animation plays, the overlay is only a picture.
      overlay.inert = true;
      // Give focus back. When nested dialogs close together (closeAll), an inner
      // dialog's trigger may be removed with the outer dialog right after this,
      // leaving focus on <body>; the microtask lets the outer dialog repair that.
      if (previouslyFocused?.isConnected) previouslyFocused.focus();
      queueMicrotask(() => {
        const active = doc.activeElement;
        const lost = !active || active === doc.body || !active.isConnected;
        if (lost && previouslyFocused?.isConnected) previouslyFocused.focus();
      });
    };
  }
}

/**
 * Modal (or non-modal) dialog. Declared in the template where it is used and
 * moved to <body> while open, so no parent's overflow or z-index can clip it.
 *
 *   <button nexaButton [nexaDialogTrigger]="profile">Edit profile</button>
 *   <nexa-dialog #profile [(open)]="isOpen" (closed)="onClosed($event)">
 *     <h2 nexaDialogTitle>Edit profile</h2>
 *     <p nexaDialogDescription>Changes are saved when you click Save.</p>
 *     <div nexaDialogBody>…</div>
 *     <div nexaDialogFooter>
 *       <button nexaButton variant="secondary" nexaDialogClose>Cancel</button>
 *       <button nexaButton nexaDialogClose="save">Save</button>
 *     </div>
 *   </nexa-dialog>
 *
 * Focus moves into the dialog on open (an element with `data-autofocus`, else
 * the first focusable one) and back to where it was on close; Tab is trapped;
 * the page can't scroll; Escape and backdrop clicks close; with nested dialogs
 * only the topmost one reacts.
 */
@Component({
  selector: "nexa-dialog",
  providers: [{ provide: NexaDialogBase, useExisting: forwardRef(() => NexaDialog) }, FRESH_CONTEXT],
  template: `
    @if (open()) {
      <div
        #overlay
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
export class NexaDialog extends NexaDialogBase {
  readonly size = input<DialogSize>();
  readonly placement = input<DialogPlacement>();
  readonly scrollBehavior = input<DialogScrollBehavior>();

  protected readonly options = computed<DialogOptions>(() => ({
    size: this.size(),
    placement: this.placement(),
    scrollBehavior: this.scrollBehavior(),
    role: this.dialogRole(),
    modal: this.modal(),
    closeOnEscape: this.closeOnEscape(),
    closeOnBackdropClick: this.closeOnBackdropClick(),
  }));
  protected readonly overlayClassName = computed(() => getDialogOverlayClassName(this.options()));
  protected readonly panelClassName = computed(() => getDialogClassName(this.options()));
}

/** Opens/closes the given dialog on click: `<button nexaButton [nexaDialogTrigger]="dlg">`. */
@Directive({
  selector: "[nexaDialogTrigger]",
  host: {
    "(click)": "dialog().toggle()",
    "[attr.aria-haspopup]": "attrs()['aria-haspopup']",
    "[attr.aria-expanded]": "attrs()['aria-expanded']",
    "[attr.aria-controls]": "attrs()['aria-controls'] ?? null",
  },
})
export class NexaDialogTrigger {
  readonly dialog = input.required<NexaDialogBase>({ alias: "nexaDialogTrigger" });
  protected readonly attrs = computed(() =>
    getDialogTriggerAttributes(this.dialog().open(), this.dialog().ids),
  );
}

/**
 * Closes the surrounding dialog on click. `nexaDialogClose="value"` is emitted
 * through `(closed)`. Add `closeAll` to close the dialogs it is nested in too.
 */
@Directive({
  selector: "[nexaDialogClose]",
  host: { "(click)": "onClick()" },
})
export class NexaDialogClose {
  protected readonly dialog = inject(NexaDialogBase);
  readonly result = input<unknown>(undefined, { alias: "nexaDialogClose" });
  /** Also close every dialog this one is nested in. Default: only this dialog. */
  readonly closeAll = input(false, { transform: booleanAttribute });

  protected onClick(): void {
    if (this.closeAll()) this.dialog.closeAll(this.result());
    else this.dialog.close(this.result());
  }
}

/** The dialog's heading; names the dialog (aria-labelledby). */
@Directive({
  selector: "[nexaDialogTitle], [nexaDrawerTitle]",
  host: { class: "nexa-dialog__title", "[id]": "dialog.ids.title" },
})
export class NexaDialogTitle {
  protected readonly dialog = inject(NexaDialogBase);
  constructor() {
    inject(DestroyRef).onDestroy(this.dialog.register("title"));
  }
}

/** Supporting text; describes the dialog (aria-describedby). */
@Directive({
  selector: "[nexaDialogDescription], [nexaDrawerDescription]",
  host: { class: "nexa-dialog__description", "[id]": "dialog.ids.description" },
})
export class NexaDialogDescription {
  protected readonly dialog = inject(NexaDialogBase);
  constructor() {
    inject(DestroyRef).onDestroy(this.dialog.register("description"));
  }
}

/** The main content; scrolls when the dialog is taller than the screen. */
@Directive({ selector: "[nexaDialogBody], [nexaDrawerBody]", host: { class: "nexa-dialog__body" } })
export class NexaDialogBody {}

/** Row of actions at the bottom. */
@Directive({ selector: "[nexaDialogFooter], [nexaDrawerFooter]", host: { class: "nexa-dialog__footer" } })
export class NexaDialogFooter {}

/** Everything needed for dialogs, for one `imports` entry. */
export const NEXA_DIALOG = [
  NexaDialog,
  NexaDialogTrigger,
  NexaDialogClose,
  NexaDialogTitle,
  NexaDialogDescription,
  NexaDialogBody,
  NexaDialogFooter,
] as const;
