import {
  Component,
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from "@angular/core";
import {
  MEGA_MENU_CLOSE_DELAY,
  MEGA_MENU_ICON_PATH,
  MEGA_MENU_OPEN_DELAY,
  attachMegaMenu,
  createHoverIntent,
  createId,
  getMegaMenuPanelClassName,
  getMegaMenuReference,
  isInCollapsedNavbar,
  openLayer,
  positionFloating,
  type MegaMenuAlign,
  type MegaMenuOpenOn,
  type MegaMenuOptions,
  type MegaMenuWidth,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** A row below everything in a mega menu. */
@Directive({ selector: "[nexaMegaMenuFooter]", host: { class: "nexa-mega-menu__footer" } })
export class NexaMegaMenuFooter {}

/**
 * A button in a navigation that opens a panel with groups of links. It is the `<li>` itself.
 *
 *   <nav nexaNavbarNav>
 *     <li nexaMegaMenu label="Products" columns="2">
 *       <div nexaMegaMenuGroups>
 *         <nexa-mega-menu-group heading="Build">
 *           <li><a nexaMegaMenuLink href="/kit" description="60 components">UI kit</a></li>
 *         </nexa-mega-menu-group>
 *       </div>
 *       <div nexaMegaMenuAside>…</div>
 *     </li>
 *   </nav>
 */
@Component({
  selector: "li[nexaMegaMenu]",
  imports: [NexaPathIcon],
  host: {
    class: "nexa-mega-menu",
    "(pointerenter)": "hovers() && intent.pointerEnter($event.pointerType)",
    "(pointerleave)": "hovers() && intent.pointerLeave($event.pointerType)",
  },
  template: `
    <button
      #trigger
      type="button"
      class="nexa-navbar__link nexa-mega-menu__trigger"
      [class.nexa-navbar__link--active]="active()"
      [id]="id + '-trigger'"
      [attr.aria-expanded]="open()"
      [attr.aria-controls]="open() ? id + '-panel' : null"
      (click)="toggle()"
    >
      {{ label() }}
      <svg nexaPathIcon class="nexa-mega-menu__chevron" style="width: 1em; height: 1em" [d]="chevronPath" />
    </button>
    @if (open()) {
      <div
        #panel
        role="group"
        [id]="id + '-panel'"
        [attr.aria-labelledby]="id + '-trigger'"
        [class]="panelClass()"
      >
        <div class="nexa-mega-menu__content" [style.--_columns]="columns()"><ng-content /></div>
        <ng-content select="[nexaMegaMenuFooter]" />
      </div>
    }
  `,
})
export class NexaMegaMenu {
  /** The text of the button. */
  readonly label = input.required<string>();
  /** One of the pages in it is the current one. */
  readonly active = input(false, { transform: booleanAttribute });
  /** "full": as wide as the bar. "auto": what the content needs. */
  readonly width = input<MegaMenuWidth>("full");
  readonly align = input<MegaMenuAlign>("start");
  /** Groups next to each other. */
  readonly columns = input(3, { transform: (value: number | string) => optionalNumber(value) ?? 3 });
  /** "hover" also opens for the mouse. A click always works. */
  readonly openOn = input<MegaMenuOpenOn>("click");
  readonly bordered = input(false, { transform: booleanAttribute });
  /** Supports `[(open)]`. */
  readonly open = model(false);

  protected readonly id = createId("nexa-mega-menu");
  protected readonly chevronPath = MEGA_MENU_ICON_PATH;
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>("trigger");
  private readonly panel = viewChild<ElementRef<HTMLElement>>("panel");
  /** In a narrow bar the panel is between the links. */
  private readonly inline = signal(false);
  private readonly options = computed<MegaMenuOptions>(() => ({
    width: this.width(),
    align: this.align(),
    columns: this.columns(),
    openOn: this.openOn(),
    bordered: this.bordered(),
  }));
  protected readonly panelClass = computed(() => getMegaMenuPanelClassName(this.options(), this.inline()));
  protected readonly intent = createHoverIntent({
    getOptions: () => ({ openDelay: MEGA_MENU_OPEN_DELAY, closeDelay: MEGA_MENU_CLOSE_DELAY }),
    isOpen: () => this.open(),
    setOpen: (open) => this.setOpen(open),
  });

  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.intent.destroy());
    afterNextRender(() =>
      destroyRef.onDestroy(
        attachMegaMenu(root, {
          isOpen: () => this.open(),
          setOpen: (open) => {
            this.intent.close();
            this.open.set(open);
          },
          isRtl: () => getComputedStyle(root).direction === "rtl",
        }),
      ),
    );
    afterRenderEffect((onCleanup) => {
      const panel = this.panel()?.nativeElement;
      const view = doc.defaultView;
      if (!panel || !view) return;
      const measure = () => this.inline.set(this.isInline());
      untracked(measure);
      // The bar can get narrow while the panel is open.
      view.addEventListener("resize", measure);
      const closeLayer = openLayer(doc, {
        id: this.id,
        element: panel,
        getInsideElements: () => [untracked(this.trigger).nativeElement],
        onEscape: () => {
          this.open.set(false);
          this.trigger().nativeElement.focus();
        },
        onOutsidePress: () => this.open.set(false),
      });
      onCleanup(() => {
        view.removeEventListener("resize", measure);
        closeLayer();
      });
    });
    afterRenderEffect((onCleanup) => {
      const floating = this.panel()?.nativeElement;
      if (!floating) return;
      if (this.inline()) {
        // Back between the links: what the positioning wrote has to go.
        floating.removeAttribute("style");
        return;
      }
      const align = this.align();
      onCleanup(
        positionFloating({
          reference: getMegaMenuReference(this.trigger().nativeElement, this.options()),
          floating,
          options: {
            placement: align === "center" ? "bottom" : align === "end" ? "bottom-end" : "bottom-start",
            flip: false,
            offset: 6,
          },
        }),
      );
    });
  }

  protected hovers(): boolean {
    return this.openOn() === "hover" && !this.isInline();
  }
  protected toggle(): void {
    this.intent.close();
    this.open.set(!this.open());
  }
  private setOpen(open: boolean): void {
    this.open.set(open);
  }
  private isInline(): boolean {
    return isInCollapsedNavbar(
      this.trigger().nativeElement,
      (element) => getComputedStyle(element as Element).display,
    );
  }
}

/** The groups of links next to each other. */
@Directive({ selector: "[nexaMegaMenuGroups]", host: { class: "nexa-mega-menu__groups" } })
export class NexaMegaMenuGroups {}

/** Links that belong together, each in an `<li>`. */
@Component({
  selector: "nexa-mega-menu-group",
  host: { class: "nexa-mega-menu__group" },
  template: `
    @if (heading()) {
      <p class="nexa-mega-menu__heading" [id]="id">{{ heading() }}</p>
    }
    <ul class="nexa-mega-menu__links" role="list" [attr.aria-labelledby]="heading() ? id : null">
      <ng-content />
    </ul>
  `,
})
export class NexaMegaMenuGroup {
  readonly heading = input<string>();
  protected readonly id = createId("nexa-mega-menu-group");
}

/** The icon of a link: `<svg nexaMegaMenuIcon …>`. */
@Directive({ selector: "[nexaMegaMenuIcon]" })
export class NexaMegaMenuIcon {}

/** One link: `<a nexaMegaMenuLink routerLink="/kit" description="60 components">UI kit</a>`. */
@Component({
  selector: "a[nexaMegaMenuLink]",
  host: { class: "nexa-mega-menu__link", "[attr.aria-current]": "active() ? 'page' : null" },
  template: `
    @if (icon()) {
      <span class="nexa-mega-menu__icon" aria-hidden="true"><ng-content select="[nexaMegaMenuIcon]" /></span>
    }
    <span class="nexa-mega-menu__text">
      <span class="nexa-mega-menu__title"><ng-content /></span>
      @if (description()) {
        <span class="nexa-mega-menu__description">{{ description() }}</span>
      }
    </span>
  `,
})
export class NexaMegaMenuLink {
  readonly description = input<string>();
  /** The current page. */
  readonly active = input(false, { transform: booleanAttribute });
  protected readonly icon = contentChild(NexaMegaMenuIcon);
}

/** Room for a picture, news or a button, next to the groups. */
@Directive({
  selector: "[nexaMegaMenuAside]",
  host: { class: "nexa-mega-menu__aside", "[class.nexa-mega-menu__aside--start]": "side() === 'start'" },
})
export class NexaMegaMenuAside {
  readonly side = input<"start" | "end">("end");
}

/** Everything needed for a mega menu, for one `imports` entry. */
export const NEXA_MEGA_MENU = [
  NexaMegaMenu,
  NexaMegaMenuGroups,
  NexaMegaMenuGroup,
  NexaMegaMenuLink,
  NexaMegaMenuIcon,
  NexaMegaMenuAside,
  NexaMegaMenuFooter,
] as const;
