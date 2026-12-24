import {
  Component,
  DestroyRef,
  type Signal,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
} from "@angular/core";
import {
  COLOR_MODE_ICON_PATHS,
  THEME_SWITCH_LABELS,
  createId,
  createThemeStore,
  getColorModes,
  getNextColorMode,
  getThemeSwitchClassName,
  type ColorMode,
  type ThemeSwitchLabels,
  type ThemeSwitchOptions,
  type ThemeSwitchSize,
  type ThemeSwitchVariant,
} from "@nexa-ui/core";
import { NexaPathIcon } from "../utils/icon";

export interface InjectThemeOptions {
  /** The name under which the browser remembers the choice. `null`: don't remember it. */
  storageKey?: string | null;
  /** The mode of someone who has not chosen yet. */
  defaultMode?: ColorMode;
  /** The element that gets the theme. Default: the whole page. */
  target?: HTMLElement | null;
}

/** The theme of the page, for your own switch: `readonly theme = injectTheme()`. */
export function injectTheme({ target, ...options }: InjectThemeOptions = {}): {
  mode: Signal<ColorMode>;
  /** What is on screen: "system" is already worked out. */
  theme: Signal<"light" | "dark">;
  setMode: (mode: ColorMode) => void;
} {
  const store = createThemeStore({ ...options, root: target });
  const mode = signal(store.getMode());
  const theme = signal(store.getTheme());
  const stop = store.subscribe(() => {
    mode.set(store.getMode());
    theme.set(store.getTheme());
  });
  inject(DestroyRef).onDestroy(stop);
  return { mode: mode.asReadonly(), theme: theme.asReadonly(), setMode: store.setMode };
}

/**
 * Light, dark, or what the computer is set to.
 *
 *   <nexa-theme-switch />
 *   <nexa-theme-switch variant="toggle" [includeSystem]="false" />
 */
@Component({
  selector: "nexa-theme-switch",
  imports: [NexaPathIcon],
  host: { style: "display: contents" },
  template: `
    @if (variant() === "toggle") {
      <button
        type="button"
        [class]="className()"
        [attr.aria-label]="title()"
        [attr.title]="showLabels() ? null : title()"
        (click)="choose(next())"
      >
        <svg nexaPathIcon [d]="icons[shown()]" />
        @if (showLabels()) {
          <span class="nexa-theme-switch__label">{{ texts()[shown()] }}</span>
        }
      </button>
    } @else {
      <fieldset [class]="className()">
        <legend class="nexa-visually-hidden">{{ texts().group }}</legend>
        @for (option of modes(); track option) {
          <label
            class="nexa-theme-switch__option"
            [attr.data-checked]="option === shown() ? '' : null"
            [attr.title]="showLabels() ? null : texts()[option]"
          >
            <input
              type="radio"
              class="nexa-theme-switch__input"
              [name]="name"
              [value]="option"
              [checked]="option === shown()"
              (change)="choose(option)"
            />
            <svg nexaPathIcon [d]="icons[option]" />
            <span [class]="showLabels() ? 'nexa-theme-switch__label' : 'nexa-visually-hidden'">{{
              texts()[option]
            }}</span>
          </label>
        }
      </fieldset>
    }
  `,
})
export class NexaThemeSwitch {
  /** "segmented": all choices next to each other. "toggle": one button that goes round. */
  readonly variant = input<ThemeSwitchVariant>();
  readonly size = input<ThemeSwitchSize>();
  /** Shows the texts too, not only the icons. */
  readonly showLabels = input(false, { transform: booleanAttribute });
  /** Offers "System": the same as the computer. */
  readonly includeSystem = input(true, { transform: booleanAttribute });
  /** A thin line around it, for a place where its colour alone is not enough. */
  readonly bordered = input(false, { transform: booleanAttribute });
  /** The name under which the browser remembers the choice. `null`: don't remember it. */
  readonly storageKey = input<string | null>();
  /** The mode of someone who has not chosen yet. */
  readonly defaultMode = input<ColorMode>("system");
  /** The element that gets the theme. Default: the whole page. */
  readonly target = input<HTMLElement | null>();
  readonly labels = input<Partial<ThemeSwitchLabels>>({});
  readonly modeChange = output<ColorMode>();

  protected readonly icons = COLOR_MODE_ICON_PATHS;
  protected readonly name = createId("nexa-theme-switch");
  protected readonly texts = computed(() => ({ ...THEME_SWITCH_LABELS, ...this.labels() }));
  private readonly store = computed(() =>
    createThemeStore({
      storageKey: this.storageKey(),
      defaultMode: this.defaultMode(),
      root: this.target(),
    }),
  );
  private readonly state = linkedSignal(() => ({
    mode: this.store().getMode(),
    theme: this.store().getTheme(),
  }));
  /** Without "System" to choose, show what that comes down to. */
  protected readonly shown = computed<ColorMode>(() => {
    const { mode, theme } = this.state();
    return mode === "system" && !this.includeSystem() ? theme : mode;
  });
  protected readonly modes = computed(() => getColorModes(this.includeSystem()));
  protected readonly next = computed(() => getNextColorMode(this.shown(), this.includeSystem()));
  protected readonly title = computed(() => `${this.texts().group}: ${this.texts()[this.shown()]}`);
  protected readonly className = computed(() => {
    const options: ThemeSwitchOptions = {
      variant: this.variant(),
      size: this.size(),
      showLabels: this.showLabels(),
      bordered: this.bordered(),
    };
    return getThemeSwitchClassName(options);
  });

  constructor() {
    afterRenderEffect((onCleanup) => {
      const store = this.store();
      const update = () => this.state.set({ mode: store.getMode(), theme: store.getTheme() });
      untracked(() => onCleanup(store.subscribe(update)));
    });
  }

  protected choose(mode: ColorMode): void {
    this.store().setMode(mode);
    this.modeChange.emit(mode);
  }
}
