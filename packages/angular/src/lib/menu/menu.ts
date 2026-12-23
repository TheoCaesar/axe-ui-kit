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
  output,
  signal,
  untracked,
  viewChild,
  type OnInit,
} from "@angular/core";
import {
  MENU_CHECK_ICON_PATH,
  MENU_CHEVRON_ICON_PATH,
  attachMenu,
  createId,
  createPointReference,
  focusAfterTabOut,
  getMenuAttributes,
  getMenuClassName,
  getMenuClickFocus,
  getMenuIds,
  getMenuItemAttributes,
  getMenuItemClassName,
  getMenuTriggerAttributes,
  getMenuTriggerKeyFocus,
  openLayer,
  positionFloating,
  shouldRestoreFocus,
  type FloatingReference,
  type MenuInitialFocus,
  type MenuItemColor,
  type MenuItemType,
  type MenuSize,
} from "@nexa-ui/core";
import { repairFocus } from "../utils/dom";
import { NexaFloatingInputs } from "../utils/floating";

/**
 * A menu of actions, moved to <body> while open.
 *
 *   <button nexaButton [nexaMenuTrigger]="actions">Actions</button>
 *   <nexa-menu #actions>
 *     <button nexaMenuItem shortcut="Ctrl+E" (click)="edit()">Edit</button>
 *     <button nexaMenuItem [nexaMenuTrigger]="share">Share</button>
 *     <nexa-menu-separator />
 *     <button nexaMenuItem color="danger" (click)="remove()">Delete</button>
 *   </nexa-menu>
 *   <nexa-menu #share>…</nexa-menu>
 *
 * A trigger inside another menu makes this menu its submenu. For a right-click
 * menu put `[nexaContextMenuTrigger]="actions"` on an area. A menu is for
 * actions; to pick a form value use a select.
 */
@Component({
  selector: "nexa-menu",
  exportAs: "nexaMenu",
  host: { style: "display: contents" },
  template: `
    @if (open()) {
      <div
        #panel
        [class]="className()"
        [id]="attrs.id"
        [attr.role]="attrs.role"
        [attr.tabindex]="attrs.tabIndex"
        [attr.aria-orientation]="attrs['aria-orientation']"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabel() ? null : (trigger()?.id ?? null)"
        [attr.data-state]="attrs['data-state']"
      >
        <ng-content />
      </div>
    }
  `,
})
export class NexaMenu extends NexaFloatingInputs {
  readonly size = input<MenuSize>();
  /** Up/Down wrap around at the ends. */
  readonly loop = input(true, { transform: booleanAttribute });
  readonly matchTriggerWidth = input(false, { transform: booleanAttribute });
  /** Accessible name. Default: the trigger's text. */
  readonly ariaLabel = input<string>();

  /** Supports `[(open)]`. */
  readonly open = model(false);
  /** Emitted every time the menu closes. */
  readonly closed = output<void>();

  readonly ids = getMenuIds(createId("nexa-menu"));
  /** @internal The button or item that opens it; set by NexaMenuTrigger. */
  readonly trigger = signal<HTMLElement | null>(null);
  /** @internal The menu this one is a submenu of. */
  readonly parent = signal<NexaMenu | null>(null);
  /** @internal Submenus, by the id of the item that opens them. */
  readonly submenus = new Map<string, NexaMenu>();

  /** How it was opened; a new object every time, so opening again moves focus again. */
  private readonly request = signal<{ focus: MenuInitialFocus; reference?: FloatingReference }>({
    focus: "none",
  });
  private readonly document = inject(DOCUMENT);
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");

  protected readonly attrs = getMenuAttributes(this.ids);
  protected readonly className = computed(() =>
    getMenuClassName({ size: this.size(), matchTriggerWidth: this.matchTriggerWidth() }),
  );

  constructor() {
    super();
    // These run after Angular has rendered the panel; their cleanups run when it closes.
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      if (panel) untracked(() => onCleanup(this.activate(panel)));
    });
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      const { focus } = this.request();
      if (panel) untracked(() => onCleanup(this.attach(panel, focus)));
    });
    afterRenderEffect((onCleanup) => {
      const floating = this.panel()?.nativeElement;
      const reference = this.request().reference ?? this.trigger();
      const submenu = this.parent() !== null;
      const own = this.floatingOptions();
      if (!floating || !reference) return;
      const options = {
        ...own,
        placement: own.placement ?? (submenu ? "right-start" : "bottom-start"),
        offset: own.offset ?? (submenu ? 2 : 4),
        // The first item lines up with the item that opened it (padding + border).
        crossOffset: own.crossOffset ?? (submenu ? -5 : 0),
      } as const;
      onCleanup(positionFloating({ reference, floating, options, mirrorInRtl: submenu }));
    });
  }

  /** Opens the menu. `reference` is a point to open at instead of the trigger. */
  show(focus: MenuInitialFocus = "none", reference?: FloatingReference): void {
    // Hovering asks again and again; only a real change should run the effects.
    if (this.open() && focus === "none" && !reference) return;
    this.request.set({ focus, reference });
    this.open.set(true);
  }

  /** Closes this menu and its submenus. */
  close(): void {
    for (const submenu of this.submenus.values()) submenu.close();
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
  }

  /** Closes the whole tree and gives focus back to the root's trigger. */
  closeAll(): void {
    const parent = this.parent();
    if (parent) {
      parent.closeAll();
      return;
    }
    // Before closing: focus may be in a submenu that disappears together with this menu.
    this.trigger()?.focus({ preventScroll: true });
    this.close();
  }

  private tabOut(panel: HTMLElement, shiftKey: boolean): void {
    const parent = this.parent();
    if (parent) {
      parent.tabOut(panel, shiftKey);
      return;
    }
    const trigger = this.trigger();
    if (trigger) focusAfterTabOut(this.document, panel, trigger, shiftKey);
    this.close();
  }

  private attach(panel: HTMLElement, initialFocus: MenuInitialFocus): () => void {
    const dir = this.document.defaultView?.getComputedStyle(panel).direction === "rtl" ? "rtl" : "ltr";
    return attachMenu(panel, {
      submenu: this.parent() !== null,
      initialFocus,
      dir,
      getLoop: () => this.loop(),
      onClose: () => this.close(),
      onTab: (shiftKey) => this.tabOut(panel, shiftKey),
      onSubmenuChange: (itemId, focus) => {
        for (const [id, submenu] of this.submenus) if (id !== itemId) submenu.close();
        if (itemId !== null) this.submenus.get(itemId)?.show(focus);
      },
    });
  }

  /** Sets up a freshly opened menu. Returns the teardown. */
  private activate(panel: HTMLElement): () => void {
    const doc = this.document;
    const previouslyFocused = doc.activeElement as HTMLElement | null;
    // "Portal": move the panel to <body>. Angular still owns the node and removes it on close.
    doc.body.appendChild(panel);
    const closeLayer = openLayer(doc, {
      id: this.ids.menu,
      element: panel,
      getInsideElements: () => [this.trigger()],
      onEscape: () => this.close(),
      onOutsidePress: () => this.close(),
    });
    return () => {
      closeLayer();
      const restore = shouldRestoreFocus(doc, panel);
      // If the component is destroyed while open, Angular doesn't remove our moved node.
      panel.remove();
      // Closed through [(open)]: the submenus don't know yet.
      for (const submenu of this.submenus.values()) submenu.close();
      if (!restore) return;
      const target = this.trigger() ?? previouslyFocused;
      target?.focus({ preventScroll: true });
      repairFocus(doc, target);
    };
  }
}

/**
 * Opens the given menu (click, Enter, Space, arrow down/up). On a
 * `nexaMenuItem` it opens a submenu (hover, click, Enter, arrow right).
 */
@Directive({
  selector: "[nexaMenuTrigger]",
  host: {
    "[attr.aria-haspopup]": "attrs()['aria-haspopup']",
    "[attr.aria-expanded]": "attrs()['aria-expanded']",
    "[attr.aria-controls]": "attrs()['aria-controls'] ?? null",
    "[attr.data-state]": "attrs()['data-state']",
    "(click)": "onClick($event)",
    "(keydown)": "onKeyDown($event)",
  },
})
export class NexaMenuTrigger implements OnInit {
  readonly menu = input.required<NexaMenu>({ alias: "nexaMenuTrigger" });
  protected readonly attrs = computed(() => getMenuTriggerAttributes(this.menu().open(), this.menu().ids));
  /** The menu this trigger is an item of, which makes the other menu a submenu. */
  private readonly parent = inject(NexaMenu, { optional: true });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const menu = this.menu();
    const { parent } = this;
    this.element.id ||= menu.ids.trigger;
    const { id } = this.element;
    menu.trigger.set(this.element);
    if (parent) {
      menu.parent.set(parent);
      parent.submenus.set(id, menu);
      this.destroyRef.onDestroy(() => parent.submenus.delete(id));
    }
  }

  // Inside a menu, attachMenu (on the parent) handles the mouse and the keyboard.
  protected onClick(event: MouseEvent): void {
    if (this.parent) return;
    if (this.menu().open()) this.menu().close();
    else this.menu().show(getMenuClickFocus(event));
  }

  protected onKeyDown(event: KeyboardEvent): void {
    const focus = getMenuTriggerKeyFocus(event.key);
    if (this.parent || !focus) return;
    event.preventDefault();
    this.menu().show(focus);
  }
}

/** An area whose right-click (or long press, or Shift+F10) opens the menu at the pointer. */
@Directive({ selector: "[nexaContextMenuTrigger]", host: { "(contextmenu)": "onContextMenu($event)" } })
export class NexaContextMenuTrigger {
  readonly menu = input.required<NexaMenu>({ alias: "nexaContextMenuTrigger" });

  protected onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    // From the keyboard there is no pointer: browsers report button 0 instead of 2.
    const focus = event.button === 2 ? "none" : "first";
    this.menu().show(focus, createPointReference(event.clientX, event.clientY));
  }
}

/** What all kinds of items share. */
@Directive({
  host: {
    type: "button",
    "[class]": "className()",
    "[attr.role]": "attrs().role",
    "[attr.tabindex]": "attrs().tabIndex",
    "[attr.aria-checked]": "attrs()['aria-checked'] ?? null",
    "[attr.aria-disabled]": "attrs()['aria-disabled'] ?? null",
    "[attr.data-text-value]": "textValue() ?? null",
    "(click)": "onClick()",
  },
})
export abstract class NexaMenuItemBase {
  /** Hint at the end, e.g. "Ctrl+C". Only shown: listening for the keys is up to the app. */
  readonly shortcut = input<string>();
  readonly color = input<MenuItemColor>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Indents the text to line up with items that have an icon. */
  readonly inset = input(false, { transform: booleanAttribute });
  /** Text for jumping to the item by typing, when it differs from the visible text. */
  readonly textValue = input<string>();

  protected readonly menu = inject(NexaMenu);
  protected readonly type: MenuItemType = "item";
  protected readonly className = computed(() =>
    getMenuItemClassName({ color: this.color(), inset: this.inset() }),
  );
  protected readonly attrs = computed(() =>
    getMenuItemAttributes({ type: this.type, checked: this.isChecked(), disabled: this.disabled() }),
  );

  constructor() {
    // Runs before the app's own (click) handlers and stops them while the item is disabled.
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const swallow = (event: Event) => {
      if (!this.disabled()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    element.addEventListener("click", swallow, { capture: true });
    inject(DestroyRef).onDestroy(() => element.removeEventListener("click", swallow, { capture: true }));
  }

  protected isChecked(): boolean {
    return false;
  }

  protected abstract onClick(): void;
}

/** Decorative icon of an item: `<svg nexaMenuIcon …>`. */
@Directive({ selector: "[nexaMenuIcon]" })
export class NexaMenuIcon {}

/** An action, on a real button or link: `<button nexaMenuItem>`, `<a nexaMenuItem href="…">`. */
@Component({
  selector: "button[nexaMenuItem], a[nexaMenuItem]",
  template: `
    <span class="nexa-menu__item-icon" aria-hidden="true"><ng-content select="[nexaMenuIcon]" /></span>
    <span class="nexa-menu__item-label"><ng-content /></span>
    @if (shortcut()) {
      <span class="nexa-menu__item-shortcut">{{ shortcut() }}</span>
    }
    @if (submenu) {
      <span class="nexa-menu__item-chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="chevronPath" />
        </svg>
      </span>
    }
  `,
})
export class NexaMenuItem extends NexaMenuItemBase {
  /** Close the menu after the click. */
  readonly closeOnSelect = input(true, { transform: booleanAttribute });
  protected readonly submenu = inject(NexaMenuTrigger, { self: true, optional: true });
  protected readonly chevronPath = MENU_CHEVRON_ICON_PATH;

  protected onClick(): void {
    if (this.closeOnSelect() && !this.submenu) this.menu.closeAll();
  }
}

/** A setting that is on or off, `[(checked)]`. The menu stays open, so several can be changed. */
@Component({
  selector: "button[nexaMenuCheckboxItem]",
  template: `
    <span class="nexa-menu__item-indicator" aria-hidden="true">
      @if (checked()) {
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path [attr.d]="checkPath" />
        </svg>
      }
    </span>
    <span class="nexa-menu__item-label"><ng-content /></span>
    @if (shortcut()) {
      <span class="nexa-menu__item-shortcut">{{ shortcut() }}</span>
    }
  `,
})
export class NexaMenuCheckboxItem extends NexaMenuItemBase {
  readonly checked = model(false);
  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  protected override readonly type = "checkbox";
  protected readonly checkPath = MENU_CHECK_ICON_PATH;

  protected override isChecked(): boolean {
    return this.checked();
  }

  protected onClick(): void {
    this.checked.update((checked) => !checked);
    if (this.closeOnSelect()) this.menu.closeAll();
  }
}

/** Related items with an optional heading: `<nexa-menu-group label="Sort by">`. */
@Component({
  selector: "nexa-menu-group",
  host: {
    role: "group",
    style: "display: block",
    "[attr.aria-labelledby]": "label() ? labelId : null",
  },
  template: `
    @if (label()) {
      <div class="nexa-menu__group-label" [id]="labelId">{{ label() }}</div>
    }
    <ng-content />
  `,
})
export class NexaMenuGroup {
  readonly label = input<string>();
  protected readonly labelId = createId("nexa-menu-group");
}

/** Makes its radio items a choice of one, `[(value)]`. Also works on `nexa-menu-group`. */
@Directive({ selector: "[nexaMenuRadioGroup]" })
export class NexaMenuRadioGroup {
  readonly value = model<string | null>(null);
}

/** One choice of a `nexaMenuRadioGroup`. The menu stays open unless `closeOnSelect` is set. */
@Component({
  selector: "button[nexaMenuRadioItem]",
  template: `
    <span class="nexa-menu__item-indicator" aria-hidden="true">
      @if (isChecked()) {
        <span class="nexa-menu__item-dot"></span>
      }
    </span>
    <span class="nexa-menu__item-label"><ng-content /></span>
    @if (shortcut()) {
      <span class="nexa-menu__item-shortcut">{{ shortcut() }}</span>
    }
  `,
})
export class NexaMenuRadioItem extends NexaMenuItemBase {
  readonly value = input.required<string>();
  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  protected override readonly type = "radio";
  private readonly group = inject(NexaMenuRadioGroup);

  protected override isChecked(): boolean {
    return this.group.value() === this.value();
  }

  protected onClick(): void {
    this.group.value.set(this.value());
    if (this.closeOnSelect()) this.menu.closeAll();
  }
}

/** A line between groups of items. */
@Directive({
  selector: "nexa-menu-separator",
  host: { role: "separator", class: "nexa-menu__separator", style: "display: block" },
})
export class NexaMenuSeparator {}

/** Everything needed for menus, for one `imports` entry. */
export const NEXA_MENU = [
  NexaMenu,
  NexaMenuTrigger,
  NexaContextMenuTrigger,
  NexaMenuItem,
  NexaMenuIcon,
  NexaMenuCheckboxItem,
  NexaMenuGroup,
  NexaMenuRadioGroup,
  NexaMenuRadioItem,
  NexaMenuSeparator,
] as const;
