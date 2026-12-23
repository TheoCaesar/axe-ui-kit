import { Component, Directive, ElementRef, booleanAttribute, computed, inject, input } from "@angular/core";
import {
  CARD_LINK_CLASS,
  getCardClassName,
  getCardFooterClassName,
  type CardFooterAlign,
  type CardOrientation,
  type CardSize,
  type CardVariant,
} from "@nexa-ui/core";

/**
 * A box that groups what belongs together. Use `nexa-card`, or `nexaCard` on an
 * element of your own such as an `<article>` or `<li>`.
 *
 *   <nexa-card>
 *     <nexa-card-media ratio="16 / 9"><img src="…" alt="" /></nexa-card-media>
 *     <nexa-card-header>
 *       <h3 nexaCardTitle>Lisbon</h3>
 *       <p nexaCardDescription>3 nights</p>
 *       <button nexaButton nexaCardAction size="sm">Edit</button>
 *     </nexa-card-header>
 *     <nexa-card-body>…</nexa-card-body>
 *     <nexa-card-footer align="end"><button nexaButton>Book</button></nexa-card-footer>
 *   </nexa-card>
 *
 * To make all of it clickable, put `nexaCardLink` on the link or button in the title.
 */
@Directive({ selector: "nexa-card, [nexaCard]", host: { "[class]": "className()" } })
export class NexaCard {
  readonly variant = input<CardVariant>();
  readonly size = input<CardSize>();
  readonly orientation = input<CardOrientation>();
  readonly divided = input(false, { transform: booleanAttribute });
  readonly selected = input(false, { transform: booleanAttribute });

  protected readonly className = computed(() =>
    getCardClassName({
      variant: this.variant(),
      size: this.size(),
      orientation: this.orientation(),
      divided: this.divided(),
      selected: this.selected(),
    }),
  );
}

/** A picture or video up to the edges of the card: above the text, below it, or next to it in a horizontal card. */
@Directive({
  selector: "nexa-card-media, [nexaCardMedia]",
  host: { class: "nexa-card__media", "[style.aspect-ratio]": "ratio() ?? null" },
})
export class NexaCardMedia {
  /** Width by height, such as "16 / 9". The picture is cut to fit. */
  readonly ratio = input<string | number>();
}

/** Before the title in the header: `<nexa-avatar nexaCardStart … />`. */
@Directive({ selector: "[nexaCardStart]", host: { class: "nexa-card__start" } })
export class NexaCardStart {}

/** At the end of the header: `<button nexaButton nexaCardAction>Edit</button>`. */
@Directive({ selector: "[nexaCardAction]" })
export class NexaCardAction {}

/** The top of a card, with the title and description in it. */
@Component({
  selector: "nexa-card-header, [nexaCardHeader]",
  host: { class: "nexa-card__header" },
  template: `
    <ng-content select="[nexaCardStart]" />
    <div class="nexa-card__heading"><ng-content /></div>
    <div class="nexa-card__action"><ng-content select="[nexaCardAction]" /></div>
  `,
})
export class NexaCardHeader {}

/** The name of the card. Goes on a heading of the level that fits the page: `<h3 nexaCardTitle>`. */
@Directive({ selector: "[nexaCardTitle]", host: { class: "nexa-card__title" } })
export class NexaCardTitle {}

/** A line below the title: `<p nexaCardDescription>`. */
@Directive({ selector: "[nexaCardDescription]", host: { class: "nexa-card__description" } })
export class NexaCardDescription {}

/** The content. Takes the free height, so footers of cards in a row line up. */
@Directive({ selector: "nexa-card-body, [nexaCardBody]", host: { class: "nexa-card__body" } })
export class NexaCardBody {}

/** The bottom of a card, for buttons. */
@Directive({ selector: "nexa-card-footer, [nexaCardFooter]", host: { "[class]": "className()" } })
export class NexaCardFooter {
  /** Which side the buttons are on, or "between" to spread them. */
  readonly align = input<CardFooterAlign>();
  protected readonly className = computed(() => getCardFooterClassName(this.align()));
}

/**
 * Makes the whole card clickable. Its text stays the name of the link, and
 * other buttons in the card keep working.
 *
 *   <h3 nexaCardTitle><a nexaCardLink routerLink="/lisbon">Lisbon</a></h3>
 *   <h3 nexaCardTitle><button nexaCardLink [attr.aria-pressed]="chosen()" (click)="choose()">Basic plan</button></h3>
 */
@Directive({
  selector: "a[nexaCardLink], button[nexaCardLink]",
  host: { class: CARD_LINK_CLASS, "[attr.type]": "type" },
})
export class NexaCardLink {
  /** A button in a form would send it, unless it says it is just a button. */
  protected readonly type =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === "BUTTON" ? "button" : null;
}

/** Everything needed for cards, for one `imports` entry. */
export const NEXA_CARD = [
  NexaCard,
  NexaCardMedia,
  NexaCardHeader,
  NexaCardStart,
  NexaCardAction,
  NexaCardTitle,
  NexaCardDescription,
  NexaCardBody,
  NexaCardFooter,
  NexaCardLink,
] as const;
