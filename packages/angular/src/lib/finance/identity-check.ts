import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import {
  APPROVED_ICON_PATH,
  IDENTITY_DOCUMENTS,
  IDENTITY_LABELS,
  TRAIL_ICON_PATHS,
  getErrorText,
  getFinanceBoxClassName,
  getIdentitySteps,
  isIdentityStepDone,
  type IdentityDocument,
  type IdentityFiles,
  type IdentityLabels,
  type IdentityResult,
  type IdentityStatus,
} from "@nexa-ui/core";
import { NexaAlert } from "../alert/alert";
import { NexaButton } from "../button/button";
import { NexaFileUpload } from "../file-upload/file-upload";
import { NEXA_RADIO } from "../radio/radio";
import { NexaSpinner } from "../spinner/spinner";
import { NEXA_STEPPER } from "../stepper/stepper";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";
import { NEXA_DESCRIPTION_LIST } from "./description-list";
import { NexaFinanceBox } from "./finance-base";

const NO_FILES: IdentityFiles<File> = { front: null, back: null, selfie: null };

/**
 * Asks for photos of a passport or ID card, step by step.
 *
 *   <nexa-identity-check selfie [status]="status()" [send]="send" />
 *
 * `send` is a function, because the component waits for its answer.
 */
@Component({
  selector: "nexa-identity-check",
  imports: [
    NexaAlert,
    NexaButton,
    NexaFileUpload,
    NexaPathIcon,
    NexaSpinner,
    ...NEXA_DESCRIPTION_LIST,
    ...NEXA_RADIO,
    ...NEXA_STEPPER,
  ],
  host: { role: "group", "[class]": "className()", "[attr.aria-label]": "texts().title" },
  template: `
    @if (result(); as one) {
      <div [class]="'nexa-finance-result nexa-finance-result--' + one.status" role="status">
        <span class="nexa-finance-result__icon" aria-hidden="true">
          @if (one.status === "checking") {
            <nexa-spinner />
          } @else {
            <svg nexaPathIcon [d]="one.status === 'approved' ? approvedPath : rejectedPath" />
          }
        </span>
        <h2 class="nexa-finance-title">{{ one.title }}</h2>
        <p>{{ one.text }}</p>
        @if (one.status === "rejected") {
          <button nexaButton type="button" (click)="retry()">{{ texts().again }}</button>
        }
        <ng-content />
      </div>
    } @else {
      <nexa-stepper size="sm" labelPosition="bottom" [value]="step()">
        <ol nexaStepperList [attr.aria-label]="texts().title">
          @for (one of steps(); track one) {
            <li nexaStep [label]="texts()[one]"></li>
          }
        </ol>
        <div [nexaStepperPanel]="0">
          <h2 data-step="document" tabindex="-1" class="nexa-finance-title">{{ texts().documentTitle }}</h2>
          <nexa-radio-group [attr.aria-label]="texts().documentTitle" [(value)]="chosen">
            @for (one of documents(); track one.id) {
              <nexa-radio [value]="one.id" [description]="one.description">{{ one.label }}</nexa-radio>
            }
          </nexa-radio-group>
        </div>
        <div [nexaStepperPanel]="1">
          <h2 data-step="upload" tabindex="-1" class="nexa-finance-title">{{ texts().uploadTitle }}</h2>
          <p class="nexa-identity__hint">{{ texts().uploadHint }}</p>
          <div class="nexa-identity__files">
            <nexa-file-upload
              fullWidth
              preview
              [label]="twoSides() ? texts().front : (document()?.label ?? texts().front)"
              [accept]="accept()"
              [maxSize]="maxSize()"
              [value]="lists().front"
              (valueChange)="setFile('front', $event)"
            />
            @if (twoSides()) {
              <nexa-file-upload
                fullWidth
                preview
                [label]="texts().back"
                [accept]="accept()"
                [maxSize]="maxSize()"
                [value]="lists().back"
                (valueChange)="setFile('back', $event)"
              />
            }
          </div>
        </div>
        @if (selfie()) {
          <div [nexaStepperPanel]="2">
            <h2 data-step="selfie" tabindex="-1" class="nexa-finance-title">{{ texts().selfieTitle }}</h2>
            <p class="nexa-identity__hint">{{ texts().selfieHint }}</p>
            <nexa-file-upload
              fullWidth
              preview
              [label]="texts().selfieField"
              [accept]="accept()"
              [maxSize]="maxSize()"
              [value]="lists().selfie"
              (valueChange)="setFile('selfie', $event)"
            />
          </div>
        }
        <div [nexaStepperPanel]="steps().length - 1">
          <h2 data-step="review" tabindex="-1" class="nexa-finance-title">{{ texts().reviewTitle }}</h2>
          <dl nexaDescriptionList divided>
            <div nexaDescriptionItem [label]="texts().document">{{ document()?.label }}</div>
            @for (one of names(); track one.label) {
              <div nexaDescriptionItem [label]="one.label">{{ one.name }}</div>
            }
          </dl>
          <p class="nexa-identity__hint">{{ texts().reviewText }}</p>
          @if (failed()) {
            <nexa-alert status="danger">{{ failed() }}</nexa-alert>
          }
        </div>
      </nexa-stepper>
      <div class="nexa-finance-actions">
        @if (step() > 0) {
          <button nexaButton type="button" variant="secondary" [disabled]="busy()" (click)="goTo(step() - 1)">
            {{ texts().previous }}
          </button>
        }
        @if (current() === "review") {
          <button nexaButton type="button" [loading]="busy()" (click)="submit()">{{ texts().submit }}</button>
        } @else {
          <button nexaButton type="button" [disabled]="!ready()" (click)="goTo(step() + 1)">
            {{ texts().next }}
          </button>
        }
      </div>
    }
  `,
})
export class NexaIdentityCheck extends NexaFinanceBox {
  /** Which documents people can use. */
  readonly documents = input<readonly IdentityDocument[]>(IDENTITY_DOCUMENTS);
  /** Also asks for a photo of the face. */
  readonly selfie = input(false, { transform: booleanAttribute });
  /** Sends the photos. Return a promise; throw an Error with a text when it didn't work. */
  readonly send = input.required<(result: IdentityResult<File>) => void | Promise<void>>();
  /** How the check goes. Without it, it is "checking" after sending. */
  readonly status = input<IdentityStatus>();
  /** Why it was rejected. */
  readonly reason = input<string>();
  /** Kinds of files. */
  readonly accept = input("image/*,.pdf");
  /** In bytes. */
  readonly maxSize = input(10_000_000, { transform: (value: number | string) => optionalNumber(value)! });
  readonly labels = input<Partial<IdentityLabels>>();
  /** Somebody wants to try again after "rejected". Set `status` back to "open" here. */
  readonly retried = output<void>();

  protected readonly approvedPath = APPROVED_ICON_PATH;
  protected readonly rejectedPath = TRAIL_ICON_PATHS.rejected;
  protected readonly step = signal(0);
  protected readonly chosen = signal<string | null>(null);
  private readonly files = signal(NO_FILES);
  protected readonly busy = signal(false);
  protected readonly failed = signal("");
  private readonly sent = signal(false);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly texts = computed(() => ({ ...IDENTITY_LABELS, ...this.labels() }));
  protected readonly steps = computed(() => getIdentitySteps(this.selfie()));
  protected readonly current = computed(() => this.steps()[this.step()] ?? "review");
  protected readonly document = computed(() => this.documents().find((one) => one.id === this.chosen()));
  protected readonly twoSides = computed(() => this.document()?.sides === 2);
  protected readonly ready = computed(() =>
    isIdentityStepDone(this.current(), this.document(), this.files()),
  );
  protected readonly result = computed(() => {
    const status = this.status() ?? (this.sent() ? "checking" : "open");
    if (status === "open") return null;
    const texts = this.texts();
    const text = (status === "rejected" && this.reason()) || texts[`${status}Text`];
    return { status, title: texts[`${status}Title`], text };
  });
  /** One list per field, which only changes together with the file. */
  protected readonly lists = computed(() => {
    const { front, back, selfie } = this.files();
    const list = (file: File | null) => (file ? [file] : []);
    return { front: list(front), back: list(back), selfie: list(selfie) };
  });
  protected readonly names = computed(() =>
    (["front", "back", "selfie"] as const).flatMap((key) => {
      const file = this.files()[key];
      return file ? { label: this.texts()[key], name: file.name } : [];
    }),
  );
  protected readonly className = computed(() =>
    getFinanceBoxClassName("identity", { variant: this.variant(), bordered: this.bordered() }),
  );

  protected setFile(key: keyof IdentityFiles, files: readonly File[]): void {
    this.files.update((old) => ({ ...old, [key]: files[0] ?? null }));
  }
  protected goTo(step: number): void {
    this.step.set(step);
    const name = this.current();
    const focus = () => this.host.querySelector<HTMLElement>(`[data-step="${name}"]`)?.focus();
    afterNextRender(focus, { injector: this.injector });
  }
  protected async submit(): Promise<void> {
    const document = this.document();
    if (!document || this.busy()) return;
    this.busy.set(true);
    this.failed.set("");
    try {
      await this.send()({ document: document.id, ...this.files() });
      this.sent.set(true);
    } catch (error) {
      this.failed.set(getErrorText(error, this.texts().failed));
    } finally {
      this.busy.set(false);
    }
  }
  protected retry(): void {
    this.files.set(NO_FILES);
    this.sent.set(false);
    this.retried.emit();
    this.goTo(this.steps().indexOf("upload"));
  }
}
