import { Component, booleanAttribute, computed, input } from "@angular/core";
import {
  formatShortcut,
  getKbdClassName,
  isApplePlatform,
  type KbdSize,
  type KbdVariant,
} from "@nexa-ui/core";

/**
 * A key of the keyboard, or keys that are pressed together.
 *
 *   <nexa-kbd>Esc</nexa-kbd>
 *   <nexa-kbd keys="mod+k" />
 */
@Component({
  selector: "nexa-kbd",
  host: { "[class]": "className()" },
  template: `
    @for (key of parts(); track $index) {
      <kbd class="nexa-kbd__key">{{ key }}</kbd>
    } @empty {
      <kbd class="nexa-kbd__key"><ng-content /></kbd>
    }
  `,
})
export class NexaKbd {
  /** A shortcut such as "mod+k": ⌘ K on a Mac, Ctrl K elsewhere. */
  readonly keys = input("");
  readonly size = input<KbdSize>();
  /** "raised" looks like a real key. */
  readonly variant = input<KbdVariant>();
  /** A thin line around it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });

  private readonly apple = isApplePlatform();
  protected readonly parts = computed(() => (this.keys() ? formatShortcut(this.keys(), this.apple) : []));
  protected readonly className = computed(() =>
    getKbdClassName({ size: this.size(), variant: this.variant(), bordered: this.bordered() }),
  );
}
