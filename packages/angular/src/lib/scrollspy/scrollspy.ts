import {
  Component,
  DOCUMENT,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
  untracked,
} from "@angular/core";
import {
  SCROLLSPY_LABEL,
  attachScrollspy,
  createScroller,
  getScrollspyClassName,
  isPlainClick,
  scrollToSection,
  type ScrollspyItemInput,
  type ScrollspyOrientation,
  type ScrollspySize,
  type ScrollspyVariant,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

/**
 * The headings of a page as links. The one you are reading is marked.
 *
 *   <nexa-scrollspy [items]="[{ value: 'install', label: 'Install' }]" />  …  <h2 id="install">
 */
@Component({
  selector: "nexa-scrollspy",
  host: {
    role: "navigation",
    style: "display: block",
    "[class]": "className()",
    "[attr.aria-label]": "label()",
  },
  template: `
    @if (heading()) {
      <p class="nexa-scrollspy__title">{{ heading() }}</p>
    }
    <ul class="nexa-scrollspy__list">
      @for (item of items(); track item.value) {
        <li>
          <a
            class="nexa-scrollspy__link"
            [attr.href]="'#' + encode(item.value)"
            [attr.aria-current]="item.value === current() ? 'location' : null"
            [attr.data-label]="item.label"
            [style.--nexa-level]="item.level ?? 1"
            (click)="go($event, item.value)"
            >{{ item.label }}</a
          >
        </li>
      }
    </ul>
  `,
})
export class NexaScrollspy {
  /** The headings: `value` is the `id` of the element on the page. */
  readonly items = input.required<readonly ScrollspyItemInput[]>();
  /** A visible title above the links. */
  readonly heading = input<string>();
  /** The name for screen readers. */
  readonly label = input(SCROLLSPY_LABEL);
  readonly variant = input<ScrollspyVariant>();
  readonly size = input<ScrollspySize>();
  readonly orientation = input<ScrollspyOrientation>();
  /** The box that scrolls. Default: the page. */
  readonly container = input<HTMLElement | null>();
  /** Room at the top in px, for example for a Navbar that sticks there. */
  readonly offset = input(undefined, { transform: optionalNumber });
  /** Puts the section in the address, so it can be shared. */
  readonly updateHash = input(false, { transform: booleanAttribute });
  readonly valueChange = output<string | null>();

  protected readonly current = signal<string | null>(null);
  protected readonly encode = encodeURIComponent;
  private readonly document = inject(DOCUMENT);
  private readonly scroller = computed(() => createScroller(this.document, this.container()));
  protected readonly className = computed(() =>
    getScrollspyClassName({ variant: this.variant(), size: this.size(), orientation: this.orientation() }),
  );

  constructor() {
    afterRenderEffect((onCleanup) => {
      const scroller = this.scroller();
      this.items();
      untracked(() =>
        onCleanup(
          attachScrollspy({
            doc: this.document,
            scroller,
            getItems: () => this.items(),
            getOffset: () => this.offset(),
            onChange: (value) => {
              if (value === this.current()) return;
              this.current.set(value);
              this.valueChange.emit(value);
            },
          }),
        ),
      );
    });
  }

  protected go(event: MouseEvent, value: string): void {
    if (!isPlainClick(event)) return;
    if (!scrollToSection(this.document, this.scroller(), value, this.offset())) return;
    event.preventDefault();
    const view = this.document.defaultView;
    if (!this.updateHash() || !view) return;
    const { pathname, search } = view.location;
    view.history.pushState(view.history.state, "", `${pathname}${search}#${encodeURIComponent(value)}`);
  }
}
