import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
} from "@angular/core";
import {
  getContainerClassName,
  getGridClassName,
  getGridColumns,
  getHeadingClassName,
  getHighlightParts,
  getStackClassName,
  getTextClassName,
  toAspectRatio,
  toHeadingLevel,
  type ContainerSize,
  type GridOptions,
  type HeadingOptions,
  type StackOptions,
  type TextOptions,
} from "@nexa-ui/core";
import { optionalNumber } from "../utils/floating";

// `align` is not used as a name here: browsers do something of their own with it on a <div> or <p>.

@Directive()
abstract class NexaStackBase {
  readonly gap = input<StackOptions["gap"]>();
  readonly alignItems = input<StackOptions["align"]>();
  readonly justify = input<StackOptions["justify"]>();
  /** Goes on on the next line when there is no room. */
  readonly wrapItems = input(false, { transform: booleanAttribute });
  /** Everything in it gets the same share of the room. */
  readonly grow = input(false, { transform: booleanAttribute });
  /** A line in between. */
  readonly divided = input(false, { transform: booleanAttribute });
  /** On a screen narrower than this, a row becomes a column. */
  readonly stackBelow = input<StackOptions["stackBelow"]>();

  protected getClass(own: StackOptions): string {
    return getStackClassName({
      gap: this.gap(),
      justify: this.justify(),
      wrap: this.wrapItems(),
      grow: this.grow(),
      divided: this.divided(),
      stackBelow: this.stackBelow(),
      ...own,
    });
  }
}

/** Things below each other, with the same space in between: `<div nexaStack gap="lg">`. */
@Directive({ selector: "[nexaStack]", host: { "[class]": "className()" } })
export class NexaStack extends NexaStackBase {
  readonly direction = input<StackOptions["direction"]>();
  protected readonly className = computed(() =>
    this.getClass({ direction: this.direction(), align: this.alignItems() }),
  );
}

/** Things next to each other: `<div nexaRow gap="sm">`. */
@Directive({ selector: "[nexaRow]", host: { "[class]": "className()" } })
export class NexaRow extends NexaStackBase {
  readonly direction = input<StackOptions["direction"]>("row");
  protected readonly className = computed(() =>
    this.getClass({ direction: this.direction(), align: this.alignItems() ?? "center" }),
  );
}

/** Columns of the same width: `<div nexaGrid minWidth="16rem">`. Without `columns`: as many as fit. */
@Directive({
  selector: "[nexaGrid]",
  host: { "[class]": "className()", "[style.--nexa-grid-columns]": "template()" },
})
export class NexaGrid {
  readonly columns = input(undefined, { transform: optionalNumber });
  /** Smallest width of a column. */
  readonly minWidth = input<string>();
  readonly gap = input<GridOptions["gap"]>();
  readonly alignItems = input<GridOptions["align"]>();
  protected readonly className = computed(() =>
    getGridClassName({ gap: this.gap(), align: this.alignItems() }),
  );
  protected readonly template = computed(
    () => getGridColumns({ columns: this.columns(), minWidth: this.minWidth() }) ?? null,
  );
}

/** A part of a grid that is wider or higher than one place: `<div nexaGridItem span="2">`. */
@Directive({
  selector: "[nexaGridItem]",
  host: { "[style.grid-column]": "column()", "[style.grid-row]": "rows() ? 'span ' + rows() : null" },
})
export class NexaGridItem {
  /** How many columns it is wide, or "full" for all of them. */
  readonly span = input<number | string>();
  readonly rows = input(undefined, { transform: optionalNumber });
  protected readonly column = computed(() => {
    const span = this.span();
    return span === "full" ? "1 / -1" : span ? `span ${span}` : null;
  });
}

/** Keeps a page in the middle, and from getting too wide: `<main nexaContainer>`. */
@Directive({ selector: "[nexaContainer]", host: { "[class]": "className()" } })
export class NexaContainer {
  readonly containerSize = input<ContainerSize>();
  /** Space at the sides. */
  readonly padded = input(true, { transform: booleanAttribute });
  protected readonly className = computed(() =>
    getContainerClassName({ size: this.containerSize(), padded: this.padded() }),
  );
}

/** A box that keeps its shape: `<div nexaAspectRatio="16/9">`. */
@Directive({
  selector: "[nexaAspectRatio]",
  host: { class: "nexa-aspect-ratio", "[style.--nexa-aspect-ratio]": "ratio()" },
})
export class NexaAspectRatio {
  readonly nexaAspectRatio = input<number | string>();
  protected readonly ratio = computed(() => toAspectRatio(this.nexaAspectRatio() || undefined));
}

@Directive()
abstract class NexaTextBase {
  readonly textColor = input<TextOptions["color"]>();
  readonly weight = input<TextOptions["weight"]>();
  readonly textAlign = input<TextOptions["align"]>();
  /** Cuts it off after this many lines. */
  readonly lines = input(undefined, { transform: optionalNumber });
  /** Lines of about the same length. */
  readonly balance = input(false, { transform: booleanAttribute });
  protected readonly clamp = computed(() => ((this.lines() ?? 0) > 1 ? this.lines() : null));
  protected getOptions() {
    return {
      color: this.textColor(),
      weight: this.weight(),
      align: this.textAlign(),
      lines: this.lines(),
      balance: this.balance(),
    };
  }
}

/** A piece of text in a size and colour of the theme: `<p nexaText textColor="muted">`. */
@Directive({
  selector: "[nexaText]",
  host: { "[class]": "className()", "[style.--nexa-text-lines]": "clamp()" },
})
export class NexaText extends NexaTextBase {
  readonly textSize = input<TextOptions["size"]>();
  /** Digits of the same width, for numbers below each other. */
  readonly tabular = input(false, { transform: booleanAttribute });
  readonly italic = input(false, { transform: booleanAttribute });
  readonly mono = input(false, { transform: booleanAttribute });
  protected readonly className = computed(() =>
    getTextClassName({
      ...this.getOptions(),
      size: this.textSize(),
      tabular: this.tabular(),
      italic: this.italic(),
      mono: this.mono(),
    }),
  );
}

/** `<h2 nexaHeading textSize="lg">`. The element is for the order of the page, the size for how it looks. */
@Directive({
  selector: "[nexaHeading]",
  host: { "[class]": "className()", "[style.--nexa-text-lines]": "clamp()" },
})
export class NexaHeading extends NexaTextBase {
  readonly textSize = input<HeadingOptions["size"]>();
  private readonly level = toHeadingLevel(
    numberAttribute(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName.slice(1)),
    2,
  );
  protected readonly className = computed(() =>
    getHeadingClassName({ ...this.getOptions(), size: this.textSize() }, this.level),
  );
}

/** Marks the words that were searched for: `<nexa-highlight text="React hooks" query="react" />`. */
@Component({
  selector: "nexa-highlight",
  // On one line: a space between the parts would show.
  template: `@for (part of parts(); track $index) {
    @if (part.match) {
      <mark class="nexa-highlight">{{ part.text }}</mark>
    } @else {
      <ng-container>{{ part.text }}</ng-container>
    }
  }`,
})
export class NexaHighlight {
  readonly text = input.required<string>();
  /** The word, or words, to mark. */
  readonly query = input<string | readonly string[]>();
  protected readonly parts = computed(() => getHighlightParts(this.text(), this.query()));
}

/** Everything for layout and text, for one `imports` entry. */
export const NEXA_LAYOUT = [
  NexaStack,
  NexaRow,
  NexaGrid,
  NexaGridItem,
  NexaContainer,
  NexaAspectRatio,
  NexaText,
  NexaHeading,
  NexaHighlight,
] as const;
