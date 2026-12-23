import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  Directive,
  ElementRef,
  Injector,
  TemplateRef,
  afterNextRender,
  computed,
  contentChild,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import {
  BREADCRUMB_LABELS,
  BREADCRUMB_MORE_ICON_PATH,
  getBreadcrumbClassName,
  getBreadcrumbItemKind,
  getBreadcrumbLinkAttributes,
  getBreadcrumbSeparator,
  splitBreadcrumb,
  type BreadcrumbCollapseMode,
  type BreadcrumbItemInput,
  type BreadcrumbLabels,
  type BreadcrumbOptions,
  type BreadcrumbOverflow,
  type BreadcrumbSeparator,
  type BreadcrumbSize,
  type BreadcrumbUnderline,
} from "@nexa-ui/core";
import { NexaMenu, NexaMenuIcon, NexaMenuItem, NexaMenuTrigger } from "../menu/menu";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** Draws the inside of an item: `<ng-template nexaBreadcrumbLabel let-item let-current="current">`. */
@Directive({ selector: "ng-template[nexaBreadcrumbLabel]" })
export class NexaBreadcrumbLabel {
  readonly template = inject<TemplateRef<{ $implicit: BreadcrumbItemInput; current: boolean }>>(TemplateRef);
}

/** Your own separator: `<ng-template nexaBreadcrumbSeparator><svg …/></ng-template>`. */
@Directive({ selector: "ng-template[nexaBreadcrumbSeparator]" })
export class NexaBreadcrumbSeparator {
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/** What `(itemClick)` sends. */
export interface BreadcrumbItemClick {
  item: BreadcrumbItemInput;
  event: MouseEvent;
}

/**
 * The way back up from the current page.
 *
 *   <nexa-breadcrumb [items]="[{ label: 'Home', href: '/' }, { label: 'Shoes', href: '/shoes' }, { label: 'Runner' }]" />
 */
@Component({
  selector: "nexa-breadcrumb",
  imports: [NgTemplateOutlet, NexaMenu, NexaMenuIcon, NexaMenuItem, NexaMenuTrigger, NexaPathIcon],
  host: { role: "navigation", "[class]": "className()", "[attr.aria-label]": "texts().nav" },
  template: `
    <ng-template #divider>
      <span class="nexa-breadcrumb__separator" aria-hidden="true">
        @if (ownSeparator(); as own) {
          <ng-container [ngTemplateOutlet]="own.template" />
        } @else if (separatorView().path; as path) {
          <svg nexaPathIcon [d]="path" />
        } @else {
          {{ separatorView().text }}
        }
      </span>
    </ng-template>
    <ng-template #content let-view>
      @if (view.item.icon) {
        <svg nexaPathIcon [d]="view.item.icon" />
      }
      <span class="nexa-breadcrumb__label" [class.nexa-breadcrumb__label--hidden]="view.item.iconOnly">
        @if (ownLabel(); as own) {
          <ng-container
            [ngTemplateOutlet]="own.template"
            [ngTemplateOutletContext]="{ $implicit: view.item, current: view.current }"
          />
        } @else {
          {{ view.item.label }}
        }
      </span>
    </ng-template>
    <ng-template #row let-view>
      @switch (view.kind) {
        @case ("link") {
          <a
            [class]="view.attrs.className"
            [attr.href]="view.item.href"
            [attr.title]="view.attrs.title"
            (click)="itemClick.emit({ item: view.item, event: $event })"
          >
            <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: view }" />
          </a>
        }
        @case ("button") {
          <button
            type="button"
            [class]="view.attrs.className"
            [attr.title]="view.attrs.title"
            (click)="itemClick.emit({ item: view.item, event: $event })"
          >
            <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: view }" />
          </button>
        }
        @default {
          <span
            [class]="view.attrs.className"
            [attr.title]="view.attrs.title"
            [attr.aria-current]="view.attrs['aria-current'] ?? null"
            [attr.aria-disabled]="view.attrs['aria-disabled'] ?? null"
          >
            <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ $implicit: view }" />
          </span>
        }
      }
      @if (!view.current) {
        <ng-container [ngTemplateOutlet]="divider" />
      }
    </ng-template>

    <ol class="nexa-breadcrumb__list">
      @for (view of before(); track $index) {
        <li class="nexa-breadcrumb__item">
          <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: view }" />
        </li>
      }
      @if (split().hidden.length > 0) {
        <li class="nexa-breadcrumb__item">
          @if (collapseMode() === "expand") {
            <button
              type="button"
              class="nexa-breadcrumb__more"
              [attr.aria-label]="texts().more"
              (click)="expand()"
            >
              <svg nexaPathIcon [d]="morePath" />
            </button>
          } @else {
            <button
              type="button"
              class="nexa-breadcrumb__more"
              [attr.aria-label]="texts().more"
              [nexaMenuTrigger]="menu"
            >
              <svg nexaPathIcon [d]="morePath" />
            </button>
            <nexa-menu #menu size="sm">
              @for (item of split().hidden; track $index) {
                @if (item.href !== undefined && !item.disabled) {
                  <a nexaMenuItem [attr.href]="item.href" (click)="itemClick.emit({ item, event: $event })">
                    @if (item.icon) {
                      <svg nexaPathIcon nexaMenuIcon [d]="item.icon" />
                    }
                    {{ item.label }}
                  </a>
                } @else {
                  <button
                    type="button"
                    nexaMenuItem
                    [disabled]="!!item.disabled"
                    (click)="itemClick.emit({ item, event: $event })"
                  >
                    @if (item.icon) {
                      <svg nexaPathIcon nexaMenuIcon [d]="item.icon" />
                    }
                    {{ item.label }}
                  </button>
                }
              }
            </nexa-menu>
          }
          <ng-container [ngTemplateOutlet]="divider" />
        </li>
      }
      @for (view of after(); track $index) {
        <li class="nexa-breadcrumb__item">
          <ng-container [ngTemplateOutlet]="row" [ngTemplateOutletContext]="{ $implicit: view }" />
        </li>
      }
    </ol>
  `,
})
export class NexaBreadcrumb {
  /** From the first page to the current one. */
  readonly items = input.required<readonly BreadcrumbItemInput[]>();
  readonly size = input<BreadcrumbSize>();
  readonly underline = input<BreadcrumbUnderline>();
  /** When it doesn't fit: "wrap", "truncate" long names, or "scroll" sideways. */
  readonly overflow = input<BreadcrumbOverflow>();
  /** Leave out the middle when there are more items than this. 0 shows everything. */
  readonly maxItems = input(undefined, { transform: optionalNumber });
  readonly itemsBefore = input(undefined, { transform: optionalNumber });
  readonly itemsAfter = input(undefined, { transform: optionalNumber });
  /** A name ("chevron", "slash", "arrow", "dot") or any other text. */
  readonly separator = input<BreadcrumbSeparator | (string & {})>("chevron");
  /** What the "…" does: open a menu with the hidden pages, or show them in place. */
  readonly collapseMode = input<BreadcrumbCollapseMode>("menu");
  /** Texts, for translation. */
  readonly labels = input<Partial<BreadcrumbLabels>>({});

  /** An item was pressed. For a router: call `event.preventDefault()` and navigate yourself. */
  readonly itemClick = output<BreadcrumbItemClick>();

  protected readonly ownLabel = contentChild(NexaBreadcrumbLabel);
  protected readonly ownSeparator = contentChild(NexaBreadcrumbSeparator);
  protected readonly morePath = BREADCRUMB_MORE_ICON_PATH;
  private readonly expanded = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  private readonly options = computed<BreadcrumbOptions>(() => ({
    size: this.size(),
    underline: this.underline(),
    overflow: this.overflow(),
    maxItems: this.maxItems(),
    itemsBefore: this.itemsBefore(),
    itemsAfter: this.itemsAfter(),
  }));
  protected readonly className = computed(() => getBreadcrumbClassName(this.options()));
  protected readonly texts = computed(() => ({ ...BREADCRUMB_LABELS, ...this.labels() }));
  protected readonly separatorView = computed(() => getBreadcrumbSeparator(this.separator()));
  protected readonly split = computed(() =>
    splitBreadcrumb(this.items(), this.expanded() ? { maxItems: 0 } : this.options()),
  );
  protected readonly before = computed(() => this.split().before.map((item) => this.view(item)));
  protected readonly after = computed(() => this.split().after.map((item) => this.view(item)));

  private view(item: BreadcrumbItemInput) {
    const current = item === this.items()[this.items().length - 1];
    return {
      item,
      current,
      kind: getBreadcrumbItemKind(item, current),
      attrs: getBreadcrumbLinkAttributes(item, current),
    };
  }

  protected expand(): void {
    const first = this.split().before.length;
    this.expanded.set(true);
    // The button is gone after this; go on at the first item it hid.
    afterNextRender(() => this.host.querySelectorAll<HTMLElement>("a, button")[first]?.focus(), {
      injector: this.injector,
    });
  }
}

/** Everything needed for breadcrumbs, for one `imports` entry. */
export const NEXA_BREADCRUMB = [NexaBreadcrumb, NexaBreadcrumbLabel, NexaBreadcrumbSeparator] as const;
