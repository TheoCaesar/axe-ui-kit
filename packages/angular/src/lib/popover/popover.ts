import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  type OnInit,
} from "@angular/core";
import {
  ALERT_CLOSE_ICON_PATH,
  POPOVER_CLOSE_DELAY,
  POPOVER_OPEN_DELAY,
  createHoverIntent,
  createId,
  cx,
  getInitialFocusTarget,
  getPopoverAttributes,
  getPopoverClassName,
  getPopoverIds,
  getPopoverTriggerAttributes,
  getTabbables,
  handlePopoverTab,
  openLayer,
  positionFloating,
  shouldRestoreFocus,
  type PopoverOptions,
  type PopoverSize,
  type PopoverTriggerMode,
} from "@axe-ui/core";
import { isFocusVisible, repairFocus } from "../utils/dom";
import { AxeFloatingInputs } from "../utils/floating";

/**
 * A small panel next to its trigger, for content people interact with. Moved
 * to <body> while open, so nothing can clip it.
 *
 *   <button axeButton [axePopoverTrigger]="filters">Filters</button>
 *   <axe-popover #filters placement="bottom-start">
 *     <h2 axePopoverTitle>Filters</h2>
 *     <p axePopoverDescription>Narrow down the list.</p>
 *     <div axePopoverBody>…</div>
 *     <button axeButton axePopoverClose>Done</button>
 *   </axe-popover>
 *
 * Focus moves in on open and back to the trigger on close. Tabbing out closes
 * it (with `modal`, Tab stays inside). Escape and a press outside close it.
 */
@Component({
  selector: "axe-popover",
  host: { style: "display: contents" },
  template: `
    @if (open()) {
      <div
        #panel
        [class]="className()"
        [id]="attrs().id"
        [attr.role]="attrs().role"
        [attr.tabindex]="attrs().tabIndex"
        [attr.aria-modal]="attrs()['aria-modal'] ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-describedby]="attrs()['aria-describedby'] ?? null"
        [attr.data-state]="attrs()['data-state']"
        (pointerenter)="onPointer('enter', $event)"
        (pointerleave)="onPointer('leave', $event)"
      >
        @if (showCloseButton()) {
          <button
            #closeButton
            type="button"
            class="axe-popover__close"
            [attr.aria-label]="closeLabel()"
            (click)="close()"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path [attr.d]="closePath" />
            </svg>
          </button>
        }
        <ng-content />
        @if (arrow()) {
          <span #arrowElement class="axe-floating-arrow" aria-hidden="true"></span>
        }
      </div>
    }
  `,
})
export class AxePopover extends AxeFloatingInputs {
  readonly size = input<PopoverSize>();
  readonly arrow = input(false, { transform: booleanAttribute });
  /** Keep keyboard focus inside while open. */
  readonly modal = input(false, { transform: booleanAttribute });
  readonly matchTriggerWidth = input(false, { transform: booleanAttribute });
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  readonly closeOnOutsidePress = input(true, { transform: booleanAttribute });
  readonly showCloseButton = input(false, { transform: booleanAttribute });
  readonly closeLabel = input("Close");
  /** Accessible name when there is no axePopoverTitle. Default: the trigger's text. */
  readonly ariaLabel = input<string>();
  /** "hover" also opens on hover and keyboard focus, for preview cards. */
  readonly triggerMode = input<PopoverTriggerMode>("click");
  readonly openDelay = input(POPOVER_OPEN_DELAY, { transform: numberAttribute });
  readonly closeDelay = input(POPOVER_CLOSE_DELAY, { transform: numberAttribute });
  /** Move focus into the popover on open. Default: true, except in hover mode. */
  readonly focusOnOpen = input<boolean>();
  /** Position next to this element instead of the trigger. */
  readonly anchor = input<HTMLElement | ElementRef<HTMLElement>>();

  /** Element to focus on close. Default: the trigger. */
  readonly finalFocus = input<HTMLElement | null>(null);
  /** Elements outside the popover that may be pressed without closing it, such as the field it belongs to. */
  readonly insideElements = input<readonly HTMLElement[]>([]);
  /** Extra class for the panel, which is moved out of this element. */
  readonly panelClass = input<string>();

  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** Emitted every time the popover closes. */
  readonly closed = output<void>();

  readonly ids = getPopoverIds(createId("axe-popover"));
  /** @internal The button that opens it; set by AxePopoverTrigger. */
  readonly trigger = signal<HTMLElement | null>(null);
  /** @internal */
  readonly intent = createHoverIntent({
    getOptions: () => ({ openDelay: this.openDelay(), closeDelay: this.closeDelay() }),
    isOpen: () => this.open(),
    setOpen: (open) => (open ? this.show() : this.close()),
  });

  protected readonly closePath = ALERT_CLOSE_ICON_PATH;
  private readonly titles = signal(0);
  private readonly descriptions = signal(0);
  private readonly document = inject(DOCUMENT);
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  private readonly arrowElement = viewChild<ElementRef<HTMLElement>>("arrowElement");
  private readonly closeButton = viewChild<ElementRef<HTMLElement>>("closeButton");

  private readonly options = computed<PopoverOptions>(() => ({
    size: this.size(),
    arrow: this.arrow(),
    modal: this.modal(),
    matchTriggerWidth: this.matchTriggerWidth(),
    showCloseButton: this.showCloseButton(),
  }));
  protected readonly className = computed(() => cx(getPopoverClassName(this.options()), this.panelClass()));
  protected readonly attrs = computed(() =>
    getPopoverAttributes(this.options(), this.ids, {
      title: this.titles() > 0,
      description: this.descriptions() > 0,
    }),
  );
  protected readonly labelledBy = computed(
    () => this.attrs()["aria-labelledby"] ?? (this.ariaLabel() ? null : (this.trigger()?.id ?? null)),
  );

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.intent.destroy());
    // Both run after Angular has rendered the panel; their cleanups run when it closes.
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      if (panel) untracked(() => onCleanup(this.activate(panel)));
    });
    afterRenderEffect((onCleanup) => {
      const floating = this.panel()?.nativeElement;
      const anchor = this.anchor();
      const reference = (anchor instanceof ElementRef ? anchor.nativeElement : anchor) ?? this.trigger();
      const arrow = this.arrowElement()?.nativeElement;
      const options = this.floatingOptions();
      if (floating && reference) onCleanup(positionFloating({ reference, floating, arrow, options }));
    });
  }

  show(): void {
    this.open.set(true);
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  toggle(): void {
    if (this.open()) this.close();
    else this.show();
  }

  /** @internal Used by AxePopoverTitle / AxePopoverDescription. */
  register(part: "title" | "description"): () => void {
    const counter = part === "title" ? this.titles : this.descriptions;
    counter.update((n) => n + 1);
    return () => counter.update((n) => n - 1);
  }

  /** @internal Focuses the first element inside. False when there is none. */
  focusFirst(): boolean {
    const panel = this.panel()?.nativeElement;
    const first = panel && getTabbables(panel)[0];
    first?.focus();
    return !!first;
  }

  /** @internal */
  contains(node: EventTarget | null): boolean {
    return this.panel()?.nativeElement.contains(node as Node | null) === true;
  }

  protected onPointer(kind: "enter" | "leave", event: PointerEvent): void {
    if (this.triggerMode() !== "hover") return;
    if (kind === "enter") this.intent.pointerEnter(event.pointerType);
    else if (!this.contains(this.document.activeElement)) this.intent.pointerLeave(event.pointerType);
  }

  /** Sets up a freshly opened popover. Returns the teardown. */
  private activate(panel: HTMLElement): () => void {
    const doc = this.document;
    const previouslyFocused = doc.activeElement as HTMLElement | null;
    const getTrigger = () => this.trigger() ?? previouslyFocused;
    const getFinalFocus = () => this.finalFocus() ?? getTrigger();
    const close = () => {
      this.intent.close();
      this.close();
    };

    // "Portal": move the panel to <body>. Angular still owns the node and removes it on close.
    doc.body.appendChild(panel);
    const closeLayer = openLayer(doc, {
      id: this.ids.content,
      element: panel,
      getInsideElements: () => [this.trigger(), ...this.insideElements()],
      onEscape: () => this.closeOnEscape() && close(),
      onOutsidePress: () => this.closeOnOutsidePress() && close(),
    });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      handlePopoverTab(event, { doc, panel, trigger: getTrigger(), modal: this.modal(), close });
    };
    panel.addEventListener("keydown", onKeyDown);
    // Angular may take the panel out of the page before the teardown runs, so remember where focus was.
    let focusInside = false;
    const onFocusIn = (event: FocusEvent) => (focusInside = panel.contains(event.target as Node));
    doc.addEventListener("focusin", onFocusIn);

    if (this.focusOnOpen() ?? this.triggerMode() !== "hover") {
      getInitialFocusTarget({
        autofocus: panel.querySelector<HTMLElement>("[data-autofocus],[autofocus]"),
        tabbables: getTabbables(panel),
        avoid: this.closeButton()?.nativeElement,
        fallback: panel,
      }).focus({ preventScroll: true });
    }

    return () => {
      closeLayer();
      panel.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusin", onFocusIn);
      // A preview card never took focus, so give it back only if it was moved inside.
      const hover = this.triggerMode() === "hover";
      const restore = shouldRestoreFocus(doc, panel) && (!hover || focusInside);
      // If the component is destroyed while open, Angular doesn't remove our moved node.
      panel.remove();
      if (!restore) return;
      if (hover) {
        this.intent.withoutFocus(() => getFinalFocus()?.focus({ preventScroll: true }));
        return;
      }
      getFinalFocus()?.focus({ preventScroll: true });
      repairFocus(doc, getFinalFocus());
    };
  }
}

/** Opens and closes the given popover: `<button axeButton [axePopoverTrigger]="pop">`. */
@Directive({
  selector: "[axePopoverTrigger]",
  host: {
    "[attr.aria-haspopup]": "attrs()['aria-haspopup']",
    "[attr.aria-expanded]": "attrs()['aria-expanded']",
    "[attr.aria-controls]": "attrs()['aria-controls'] ?? null",
    "[attr.data-state]": "attrs()['data-state']",
    "(click)": "onClick()",
    "(pointerenter)": "hover() && popover().intent.pointerEnter($event.pointerType)",
    "(pointerleave)": "hover() && popover().intent.pointerLeave($event.pointerType)",
    "(focus)": "onFocus()",
    "(blur)": "onBlur($event)",
    "(keydown.tab)": "onTab($event)",
  },
})
export class AxePopoverTrigger implements OnInit {
  readonly popover = input.required<AxePopover>({ alias: "axePopoverTrigger" });
  protected readonly hover = computed(() => this.popover().triggerMode() === "hover");
  protected readonly attrs = computed(() =>
    getPopoverTriggerAttributes(this.popover().open(), this.popover().ids),
  );
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  ngOnInit(): void {
    const popover = this.popover();
    this.element.id ||= popover.ids.trigger;
    popover.trigger.set(this.element);
  }

  protected onClick(): void {
    if (this.hover()) this.popover().show();
    else this.popover().toggle();
  }

  protected onFocus(): void {
    if (this.hover() && isFocusVisible(this.element)) this.popover().intent.focus();
  }

  protected onBlur(event: FocusEvent): void {
    if (this.hover() && !this.popover().contains(event.relatedTarget)) this.popover().intent.blur();
  }

  /** The panel is at the end of the page, so Tab needs help to get into it. */
  protected onTab(event: Event): void {
    if (this.hover() && this.popover().open() && this.popover().focusFirst()) event.preventDefault();
  }
}

/** Closes the surrounding popover on click. */
@Directive({ selector: "[axePopoverClose]", host: { "(click)": "popover.close()" } })
export class AxePopoverClose {
  protected readonly popover = inject(AxePopover);
}

/** The popover's heading; names it (aria-labelledby). */
@Directive({
  selector: "[axePopoverTitle]",
  host: { class: "axe-popover__title", "[id]": "popover.ids.title" },
})
export class AxePopoverTitle {
  protected readonly popover = inject(AxePopover);
  constructor() {
    inject(DestroyRef).onDestroy(this.popover.register("title"));
  }
}

/** Supporting text; describes the popover (aria-describedby). */
@Directive({
  selector: "[axePopoverDescription]",
  host: { class: "axe-popover__description", "[id]": "popover.ids.description" },
})
export class AxePopoverDescription {
  protected readonly popover = inject(AxePopover);
  constructor() {
    inject(DestroyRef).onDestroy(this.popover.register("description"));
  }
}

/** The main content; scrolls when there is not enough room on screen. */
@Directive({ selector: "[axePopoverBody]", host: { class: "axe-popover__body" } })
export class AxePopoverBody {}

/** Everything needed for popovers, for one `imports` entry. */
export const AXE_POPOVER = [
  AxePopover,
  AxePopoverTrigger,
  AxePopoverClose,
  AxePopoverTitle,
  AxePopoverDescription,
  AxePopoverBody,
] as const;
