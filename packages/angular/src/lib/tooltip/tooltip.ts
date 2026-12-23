import {
  DOCUMENT,
  DestroyRef,
  Directive,
  ElementRef,
  type TemplateRef,
  ViewContainerRef,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  untracked,
} from "@angular/core";
import {
  FLOATING_ARROW_CLASS,
  Keys,
  TOOLTIP_DEFAULTS,
  createHoverIntent,
  createId,
  getTooltipClassName,
  getTooltipTriggerAttributes,
  positionFloating,
  resolveTooltipOptions,
  type FloatingPlacement,
  type TooltipOptions,
  type TooltipRelationship,
  type TooltipSize,
  type TooltipVariant,
} from "@nexa-ui/core";
import { isFocusVisible } from "../utils/dom";
import { optionalNumber } from "../utils/floating";

/**
 * A short hint next to an element, on hover, keyboard focus or long press.
 *
 *   <button nexaButton nexaTooltip="Ctrl+S">Save</button>
 *   <button nexaTooltip="Delete" tooltipRelationship="label">×</button>   the tooltip is the button's name
 *   <button [nexaTooltip]="rich">…</button> <ng-template #rich>Some <b>bold</b> text</ng-template>
 *
 * A disabled <button> sends no mouse events: put the tooltip on a
 * <span tabindex="0"> around it to explain why it is disabled.
 */
@Directive({
  selector: "[nexaTooltip]",
  exportAs: "nexaTooltip",
  host: {
    "(pointerenter)": "intent.pointerEnter($event.pointerType)",
    "(pointerleave)": "intent.pointerLeave($event.pointerType)",
    "(pointerdown)": "$event.pointerType === 'touch' ? intent.touchStart() : intent.close()",
    "(pointerup)": "$event.pointerType === 'touch' && intent.touchEnd()",
    "(pointercancel)": "$event.pointerType === 'touch' && intent.touchEnd()",
    "(focus)": "onFocus()",
    "(blur)": "intent.blur()",
  },
})
export class NexaTooltip {
  /** The text, or a template for rich content. Nothing is shown when it is empty. */
  readonly content = input<string | TemplateRef<unknown> | null | undefined>(undefined, {
    alias: "nexaTooltip",
  });
  readonly placement = input<FloatingPlacement>("top", { alias: "tooltipPlacement" });
  readonly offset = input(undefined, { alias: "tooltipOffset", transform: optionalNumber });
  readonly variant = input<TooltipVariant>(TOOLTIP_DEFAULTS.variant, { alias: "tooltipVariant" });
  readonly size = input<TooltipSize>(TOOLTIP_DEFAULTS.size, { alias: "tooltipSize" });
  readonly arrow = input(true, { alias: "tooltipArrow", transform: booleanAttribute });
  /** Wait before opening on hover, in ms. */
  readonly openDelay = input(undefined, { alias: "tooltipOpenDelay", transform: optionalNumber });
  /** Wait before closing, in ms. */
  readonly closeDelay = input(undefined, { alias: "tooltipCloseDelay", transform: optionalNumber });
  /** Keep the tooltip open while the pointer is over it. */
  readonly interactive = input(true, { alias: "tooltipInteractive", transform: booleanAttribute });
  /** "label" makes the text the element's name, for icon-only buttons. */
  readonly relationship = input<TooltipRelationship>(TOOLTIP_DEFAULTS.relationship, {
    alias: "tooltipRelationship",
  });
  readonly disabled = input(false, { alias: "tooltipDisabled", transform: booleanAttribute });
  /** Supports `[(tooltipOpen)]`. */
  readonly open = model(false, { alias: "tooltipOpen" });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly views = inject(ViewContainerRef);
  private readonly id = createId("nexa-tooltip");

  private readonly options = computed<TooltipOptions>(() => ({
    variant: this.variant(),
    size: this.size(),
    arrow: this.arrow(),
    openDelay: this.openDelay(),
    closeDelay: this.closeDelay(),
    interactive: this.interactive(),
    relationship: this.relationship(),
    disabled: this.disabled() || !this.content(),
  }));

  protected readonly intent = createHoverIntent({
    getOptions: () => resolveTooltipOptions(this.options()),
    isOpen: () => this.open(),
    setOpen: (open) => this.open.set(open),
    grouped: true,
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.intent.destroy());

    // The name of an icon button has to be there while the tooltip is closed, too.
    afterRenderEffect(() => {
      const content = this.content();
      if (this.relationship() !== "label" || typeof content !== "string" || !content) return;
      this.host.setAttribute("aria-label", content);
    });

    afterRenderEffect((onCleanup) => {
      const options = this.options();
      const content = this.content();
      const placement = this.placement();
      const offset = this.offset();
      if (!this.open() || options.disabled || !content) return;
      untracked(() => onCleanup(this.show(content, options, placement, offset)));
    });
  }

  protected onFocus(): void {
    if (isFocusVisible(this.host)) this.intent.focus();
  }

  /** Puts the tooltip into <body>. Returns the function that removes it. */
  private show(
    content: string | TemplateRef<unknown>,
    options: TooltipOptions,
    placement: FloatingPlacement,
    offset: number | undefined,
  ): () => void {
    const { document: doc, host, id, intent } = this;
    const panel = doc.createElement("div");
    panel.id = id;
    panel.setAttribute("role", "tooltip");
    panel.className = getTooltipClassName(options);

    const view = typeof content === "string" ? null : this.views.createEmbeddedView(content);
    if (view) {
      view.detectChanges();
      panel.append(...(view.rootNodes as Node[]));
    } else {
      panel.textContent = content as string;
    }
    let arrow: HTMLElement | null = null;
    if (options.arrow) {
      arrow = doc.createElement("span");
      arrow.className = FLOATING_ARROW_CLASS;
      arrow.setAttribute("aria-hidden", "true");
      panel.append(arrow);
    }
    panel.addEventListener("pointerenter", (event) => {
      if (options.interactive) intent.pointerEnter(event.pointerType);
    });
    panel.addEventListener("pointerleave", (event) => intent.pointerLeave(event.pointerType));
    doc.body.append(panel);

    // ARIA is set here and not in host bindings, which would erase the element's own attributes.
    const describedBy = host.getAttribute("aria-describedby");
    const text = typeof content === "string" ? content : undefined;
    const aria = Object.entries(getTooltipTriggerAttributes(options, { id, open: true, text, describedBy }));
    const before = aria.map(([name]) => [name, host.getAttribute(name)] as const);
    for (const [name, value] of aria) host.setAttribute(name, value as string);

    // Escape closes the tooltip first, before a dialog around it (capture phase).
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== Keys.Escape) return;
      event.preventDefault();
      intent.close();
    };
    doc.addEventListener("keydown", onKeyDown, true);
    const stop = positionFloating({
      reference: host,
      floating: panel,
      arrow,
      options: { placement, offset },
    });

    return () => {
      stop();
      doc.removeEventListener("keydown", onKeyDown, true);
      for (const [name, value] of before) {
        if (value === null) host.removeAttribute(name);
        else host.setAttribute(name, value);
      }
      view?.destroy();
      panel.remove();
    };
  }
}
