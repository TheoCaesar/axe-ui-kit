import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injectable,
  TemplateRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  ALERT_CLOSE_ICON_PATH,
  ALERT_ICON_PATHS,
  attachSwipe,
  attachToaster,
  canStartToastSwipe,
  createToaster,
  getToastClassName,
  getToastRole,
  getToastSwipeDirection,
  getToasterAttributes,
  getToasterListClassName,
  groupToastsByPlacement,
  type AttachedToaster,
  type ToastData,
  type ToastDismissReason,
  type ToastPlacement,
  type ToastVariant,
  type Toaster,
} from "@nexa-ui/core";
import { NexaSpinner } from "../spinner/spinner";
import { optionalNumber } from "../utils/floating";

/** What a toast can show: text, or an `<ng-template>` for rich content. */
export type NexaToastContent = string | TemplateRef<unknown>;

/**
 * Shows toasts from anywhere:
 *
 *   private readonly toast = inject(NexaToast);
 *   this.toast.success("Saved");
 *   this.toast.show({ title: "Archived", action: { label: "Undo", onClick: () => this.undo() } });
 *   this.toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Could not save" });
 *
 * Needs one <nexa-toaster /> in the app to draw them.
 */
@Injectable({ providedIn: "root" })
export class NexaToast implements Toaster<NexaToastContent> {
  private readonly store = createToaster<NexaToastContent>();
  readonly show = this.store.show;
  readonly info = this.store.info;
  readonly success = this.store.success;
  readonly warning = this.store.warning;
  readonly error = this.store.error;
  readonly loading = this.store.loading;
  readonly promise = this.store.promise;
  readonly update = this.store.update;
  readonly dismiss = this.store.dismiss;
  readonly dismissAll = this.store.dismissAll;
  readonly pause = this.store.pause;
  readonly resume = this.store.resume;
  readonly configure = this.store.configure;
  readonly getToasts = this.store.getToasts;
  readonly isPaused = this.store.isPaused;
  readonly subscribe = this.store.subscribe;
}

/** One toast in the list. Internal. */
@Component({
  // An <li>, so the list stays a real list.
  selector: "li[nexaToastItem]",
  imports: [NgTemplateOutlet, NexaSpinner],
  host: {
    "[class]": "className()",
    "[attr.data-state]": "toast().state",
    "[attr.data-swipe-direction]": "direction()",
    "aria-atomic": "true",
  },
  template: `
    @if (toast().icon !== false) {
      <span class="nexa-toast__icon" aria-hidden="true">
        @if (template(toast().icon); as icon) {
          <ng-container [ngTemplateOutlet]="icon" />
        } @else if (iconPath(); as path) {
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path [attr.d]="path" />
          </svg>
        } @else {
          <nexa-spinner size="sm" color="current" [label]="null" />
        }
      </span>
    }
    <div class="nexa-toast__content" [attr.role]="role() ?? null">
      @if (toast().title; as title) {
        <div class="nexa-toast__title">
          @if (template(title); as tpl) {
            <ng-container [ngTemplateOutlet]="tpl" />
          } @else {
            {{ title }}
          }
        </div>
      }
      @if (toast().description; as description) {
        <div class="nexa-toast__description">
          @if (template(description); as tpl) {
            <ng-container [ngTemplateOutlet]="tpl" />
          } @else {
            {{ description }}
          }
        </div>
      }
    </div>
    @if (toast().action; as action) {
      <button
        type="button"
        class="nexa-toast__action"
        [attr.title]="action.altText ?? null"
        (click)="onAction()"
      >
        {{ action.label }}
      </button>
    }
    @if (toast().closable) {
      <button
        type="button"
        class="nexa-toast__close"
        [attr.aria-label]="closeLabel()"
        (click)="dismissed.emit('close')"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <path [attr.d]="closePath" />
        </svg>
      </button>
    }
    @if (hasProgress()) {
      <!-- A new element for every update, so the bar starts again. -->
      @for (revision of [toast().revision]; track revision) {
        <span
          class="nexa-toast__progress"
          [style.animation-duration.ms]="toast().duration"
          aria-hidden="true"
        ></span>
      }
    }
  `,
})
export class NexaToastItem {
  readonly toast = input.required<ToastData<NexaToastContent>>({ alias: "nexaToastItem" });
  readonly closeLabel = input.required<string>();
  readonly dismissed = output<ToastDismissReason>();

  private readonly root = inject(DOCUMENT).documentElement;
  protected readonly closePath = ALERT_CLOSE_ICON_PATH;
  protected readonly className = computed(() => getToastClassName(this.toast()));
  protected readonly role = computed(() => getToastRole(this.toast().status));
  protected readonly direction = computed(() =>
    getToastSwipeDirection(this.toast().placement, this.root.dir),
  );
  protected readonly hasProgress = computed(
    () => this.toast().showProgress && Number.isFinite(this.toast().duration),
  );
  protected readonly iconPath = computed(() => {
    const { status } = this.toast();
    return status === "loading" ? null : ALERT_ICON_PATHS[status];
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const detach = attachSwipe(element, {
        getDirection: () => this.direction(),
        canStart: (event) => this.toast().closable && canStartToastSwipe(event),
        onDismiss: () => this.dismissed.emit("swipe"),
      });
      destroyRef.onDestroy(detach);
    });
  }

  protected template(content: NexaToastContent | false | undefined): TemplateRef<unknown> | null {
    return content instanceof TemplateRef ? content : null;
  }

  protected onAction(): void {
    const { action } = this.toast();
    action?.onClick();
    if (!action?.keepOpen) this.dismissed.emit("action");
  }
}

/**
 * Draws the toasts. Put it once in the app's root template; its inputs are the
 * defaults for every toast.
 */
@Component({
  selector: "nexa-toaster",
  imports: [NexaToastItem],
  host: { style: "display: contents" },
  template: `
    <section
      #region
      class="nexa-toaster"
      [attr.aria-label]="attrs()['aria-label']"
      [attr.aria-live]="attrs()['aria-live']"
      [attr.aria-relevant]="attrs()['aria-relevant']"
      [attr.aria-atomic]="attrs()['aria-atomic']"
      [attr.tabindex]="attrs().tabIndex"
      data-nexa-layer-exempt
      [attr.data-paused]="paused() ? '' : null"
    >
      @for (group of groups(); track group.placement) {
        <ol [class]="listClass(group.placement)">
          @for (item of group.toasts; track item.id) {
            <li
              [nexaToastItem]="item"
              [closeLabel]="closeLabel()"
              (dismissed)="dismiss(item.id, $event)"
            ></li>
          }
        </ol>
      }
    </section>
  `,
})
export class NexaToaster {
  /** Draw a toaster of your own (`createToaster<NexaToastContent>()`) instead of the NexaToast service. */
  readonly toaster = input<Toaster<NexaToastContent>>(inject(NexaToast));
  readonly placement = input<ToastPlacement>();
  readonly variant = input<ToastVariant>();
  /** Time on screen in ms. */
  readonly duration = input(undefined, { transform: optionalNumber });
  /** Most toasts on screen per placement; the rest wait. */
  readonly max = input(undefined, { transform: optionalNumber });
  readonly closable = input(true, { transform: booleanAttribute });
  readonly showProgress = input(false, { transform: booleanAttribute });
  /** Accessible name of the region. */
  readonly label = input<string>();
  readonly closeLabel = input("Dismiss");

  private readonly toasts = signal<ReadonlyArray<ToastData<NexaToastContent>>>([]);
  protected readonly paused = signal(false);
  protected readonly attrs = computed(() => getToasterAttributes(this.label()));
  protected readonly groups = computed(() => groupToastsByPlacement(this.toasts()));
  protected readonly listClass = getToasterListClassName;

  private readonly document = inject(DOCUMENT);
  private readonly region = viewChild.required<ElementRef<HTMLElement>>("region");
  private attached: AttachedToaster | null = null;

  constructor() {
    effect(() => {
      this.toaster().configure({
        placement: this.placement(),
        variant: this.variant(),
        duration: this.duration(),
        max: this.max(),
        closable: this.closable(),
        showProgress: this.showProgress(),
      });
    });
    effect((onCleanup) => {
      const toaster = this.toaster();
      const read = () => {
        this.toasts.set(toaster.getToasts());
        this.paused.set(toaster.isPaused());
      };
      read();
      onCleanup(toaster.subscribe(read));
    });
    afterRenderEffect((onCleanup) => {
      const region = this.region().nativeElement;
      // "Portal": in <body> no parent can clip it or put something above it.
      this.document.body.appendChild(region);
      const attached = attachToaster(region, this.document, this.toaster());
      this.attached = attached;
      onCleanup(() => attached.destroy());
    });
    afterRenderEffect(() => {
      this.toasts();
      this.attached?.sync();
    });
    // Angular removes only the host when the component is destroyed, not the moved region.
    inject(DestroyRef).onDestroy(() => this.region().nativeElement.remove());
  }

  protected dismiss(id: string, reason: ToastDismissReason): void {
    if (reason !== "swipe") this.attached?.keepFocus();
    this.toaster().dismiss(id, reason);
  }
}
