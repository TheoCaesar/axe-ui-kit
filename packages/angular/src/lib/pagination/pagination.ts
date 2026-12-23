import { NgTemplateOutlet } from "@angular/common";
import { Component, booleanAttribute, computed, input, model, numberAttribute } from "@angular/core";
import {
  PAGINATION_DEFAULT_PAGE_SIZE,
  PAGINATION_ICON_PATHS,
  PAGINATION_LABELS,
  clampPage,
  getPageAfterResize,
  getPageCount,
  getPageRange,
  getPaginationClassName,
  getPaginationItemAttributes,
  getPaginationItemClassName,
  getPaginationItems,
  getPaginationTarget,
  isModifiedClick,
  parsePageInput,
  type PaginationAlign,
  type PaginationControl,
  type PaginationLabels,
  type PaginationOptions,
  type PaginationShape,
  type PaginationSize,
  type PaginationVariant,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/** One page number or arrow button, ready to draw. */
interface ItemView {
  target: number | null;
  /** Page number; for arrow buttons there is an icon instead. */
  text?: number;
  icon?: string;
  className: string;
  attrs: ReturnType<typeof getPaginationItemAttributes>;
  href: string | null;
}

/**
 * Page numbers for a long list.
 *
 *   <nexa-pagination [total]="97" [(page)]="page" />
 *   <nexa-pagination [count]="10" [(page)]="page" />
 */
@Component({
  selector: "nexa-pagination",
  imports: [NgTemplateOutlet],
  host: {
    role: "navigation",
    "[class]": "className()",
    "[attr.aria-label]": "ariaLabel() ?? texts().nav",
  },
  template: `
    <ng-template #itemTemplate let-item>
      @if (item.href !== null) {
        <a
          [class]="item.className"
          [href]="item.href"
          [attr.aria-label]="item.attrs['aria-label']"
          [attr.aria-current]="item.attrs['aria-current'] ?? null"
          (click)="onClick($event, item)"
        >
          <ng-container
            [ngTemplateOutlet]="contentTemplate"
            [ngTemplateOutletContext]="{ $implicit: item }"
          />
        </a>
      } @else {
        <button
          type="button"
          [class]="item.className"
          [attr.aria-label]="item.attrs['aria-label']"
          [attr.aria-current]="item.attrs['aria-current'] ?? null"
          [attr.aria-disabled]="item.attrs['aria-disabled'] ?? null"
          (click)="onClick($event, item)"
        >
          <ng-container
            [ngTemplateOutlet]="contentTemplate"
            [ngTemplateOutletContext]="{ $implicit: item }"
          />
        </button>
      }
    </ng-template>
    <ng-template #sizeTemplate>
      @if (pageSizeOptions(); as sizes) {
        <label class="nexa-pagination__size">
          {{ texts().pageSize }}
          <select class="nexa-pagination__select" [disabled]="disabled()" (change)="onPageSize($event)">
            @for (size of sizes; track size) {
              <option [value]="size" [selected]="size === pageSize()">{{ size }}</option>
            }
          </select>
        </label>
      }
    </ng-template>
    <ng-template #contentTemplate let-item>
      @if (item.icon) {
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path [attr.d]="item.icon" />
        </svg>
      } @else {
        {{ item.text }}
      }
    </ng-template>

    @if (rangeText() !== null) {
      <span class="nexa-pagination__range">{{ rangeText() }}</span>
    }
    @if (align() === "split") {
      <ng-container [ngTemplateOutlet]="sizeTemplate" />
    }
    <ul class="nexa-pagination__list">
      @for (control of before(); track $index) {
        <li>
          <ng-container
            [ngTemplateOutlet]="itemTemplate"
            [ngTemplateOutletContext]="{ $implicit: control }"
          />
        </li>
      }
      @if (compact()) {
        <li class="nexa-pagination__status" aria-live="polite">
          {{ texts().pageOf(current(), pageCount()) }}
        </li>
      } @else {
        @for (page of pages(); track page.key) {
          <li>
            @if (page.item) {
              <ng-container
                [ngTemplateOutlet]="itemTemplate"
                [ngTemplateOutletContext]="{ $implicit: page.item }"
              />
            } @else {
              <span class="nexa-pagination__ellipsis" aria-hidden="true">…</span>
            }
          </li>
        }
      }
      @for (control of after(); track $index) {
        <li>
          <ng-container
            [ngTemplateOutlet]="itemTemplate"
            [ngTemplateOutletContext]="{ $implicit: control }"
          />
        </li>
      }
    </ul>
    @if (align() !== "split") {
      <ng-container [ngTemplateOutlet]="sizeTemplate" />
    }
    @if (showJump()) {
      <label class="nexa-pagination__jump">
        {{ texts().jump }}
        <input
          #typed
          class="nexa-pagination__input"
          inputmode="numeric"
          [disabled]="disabled()"
          (keydown.enter)="$event.preventDefault(); goToTyped(typed)"
          (blur)="goToTyped(typed)"
        />
      </label>
    }
  `,
})
export class NexaPagination {
  /** Number of pages. Not needed when `total` is given. */
  readonly count = input(undefined, { transform: optionalNumber });
  /** Number of rows in the whole list; the number of pages follows from it. */
  readonly total = input(undefined, { transform: optionalNumber });
  /** The current page, from 1. Supports `[(page)]`. */
  readonly page = model(1);
  /** Rows per page (used with `total`). Supports `[(pageSize)]`. */
  readonly pageSize = model(PAGINATION_DEFAULT_PAGE_SIZE);
  /** Shows a "Rows per page" choice with these sizes. */
  readonly pageSizeOptions = input<readonly number[]>();

  readonly variant = input<PaginationVariant>();
  readonly size = input<PaginationSize>();
  readonly shape = input<PaginationShape>();
  /** Where the parts go in the full width. "split": rows per page at the start, page buttons at the end. */
  readonly align = input<PaginationAlign>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Pages shown on each side of the current one. */
  readonly siblings = input(1, { transform: numberAttribute });
  /** Pages always shown at the start and the end. */
  readonly boundaries = input(1, { transform: numberAttribute });
  readonly showPrevNext = input(true, { transform: booleanAttribute });
  readonly showFirstLast = input(false, { transform: booleanAttribute });
  /** "Page 3 of 10" instead of a button per page, for small screens. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Text such as "11–20 of 97" (needs `total`). */
  readonly showRange = input(false, { transform: booleanAttribute });
  /** A field to type a page number into. */
  readonly showJump = input(false, { transform: booleanAttribute });
  /**
   * Makes every page a real link, so it can be opened in a new tab. A normal
   * click only changes `page`; see `followLinks`.
   */
  readonly getHref = input<(page: number) => string>();
  /** With `getHref`: let the browser follow the links. */
  readonly followLinks = input(false, { transform: booleanAttribute });
  /** Texts, for translation. */
  readonly labels = input<Partial<PaginationLabels>>({});
  readonly ariaLabel = input<string>();

  private readonly options = computed<PaginationOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    shape: this.shape(),
    align: this.align(),
    disabled: this.disabled(),
    siblings: this.siblings(),
    boundaries: this.boundaries(),
  }));
  protected readonly className = computed(() => getPaginationClassName(this.options()));
  protected readonly texts = computed(() => ({ ...PAGINATION_LABELS, ...this.labels() }));
  protected readonly pageCount = computed(
    () => this.count() ?? getPageCount(this.total() ?? 0, this.pageSize()),
  );
  protected readonly current = computed(() => clampPage(this.page(), this.pageCount()));
  protected readonly rangeText = computed(() => {
    const total = this.total();
    if (!this.showRange() || total === undefined) return null;
    const { from, to } = getPageRange(this.current(), this.pageSize(), total);
    return this.texts().range(from, to, total);
  });
  protected readonly before = computed(() => [
    ...(this.showFirstLast() ? [this.controlView("first")] : []),
    ...(this.showPrevNext() ? [this.controlView("previous")] : []),
  ]);
  protected readonly after = computed(() => [
    ...(this.showPrevNext() ? [this.controlView("next")] : []),
    ...(this.showFirstLast() ? [this.controlView("last")] : []),
  ]);
  protected readonly pages = computed(() =>
    getPaginationItems(this.current(), this.pageCount(), this.options()).map((key) => ({
      key,
      item: typeof key === "number" ? this.pageView(key) : null,
    })),
  );

  private pageView(page: number): ItemView {
    const current = page === this.current();
    return {
      ...this.itemView(page, this.texts().page(page), current),
      text: page,
      className: getPaginationItemClassName(current),
    };
  }

  private controlView(control: PaginationControl): ItemView {
    const target = getPaginationTarget(control, this.current(), this.pageCount());
    return {
      ...this.itemView(target, this.texts()[control]),
      icon: PAGINATION_ICON_PATHS[control],
      className: getPaginationItemClassName(false, true),
    };
  }

  private itemView(target: number | null, label: string, current = false) {
    const inert = this.disabled() || target === null;
    return {
      target: inert ? null : target,
      attrs: getPaginationItemAttributes({ label, current, disabled: inert }),
      href: inert ? null : (this.getHref()?.(target) ?? null),
    };
  }

  protected onClick(event: MouseEvent, item: ItemView): void {
    if (item.target === null) return;
    if (item.href !== null) {
      if (isModifiedClick(event)) return;
      if (!this.followLinks()) event.preventDefault();
    }
    this.page.set(item.target);
  }

  protected onPageSize(event: Event): void {
    const next = Number((event.target as HTMLSelectElement).value);
    const page = getPageAfterResize(this.current(), this.pageSize(), next);
    this.pageSize.set(next);
    this.page.set(page);
  }

  protected goToTyped(field: HTMLInputElement): void {
    const target = parsePageInput(field.value, this.pageCount());
    if (target !== null) this.page.set(target);
    field.value = "";
  }
}
