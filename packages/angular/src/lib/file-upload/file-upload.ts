import { NgTemplateOutlet } from "@angular/common";
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from "@angular/core";
import {
  FILE_ICON_PATH,
  FILE_PREVIEW_TEXT_LIMIT,
  FILE_UPLOAD_ICON_PATH,
  FILE_UPLOAD_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  addFiles,
  attachDropzone,
  formatFileSize,
  getFileKindLabel,
  getFilePreviewKind,
  getFileSummary,
  getFileUploadClassName,
  getRejectionMessages,
  isImageFile,
  resolveOptions,
  syncFileInput,
  type FileState,
  type FileUploadLabels,
  type FileUploadRules,
  type FileUploadVariant,
  type FileUploadView,
  type RejectedFile,
} from "@nexa-ui/core";
import { NEXA_DIALOG } from "../dialog/dialog";
import { FIELD_LABEL, NexaField } from "../utils/field";
import { optionalNumber } from "../utils/floating";
import { NexaPathIcon } from "../utils/icon";

/** Gives an element (img, video, audio, iframe) a file to show, and gives the memory back afterwards. Only used inside the kit. */
@Directive({ selector: "[nexaFilePreview]" })
export class NexaFilePreview {
  readonly file = input.required<File>({ alias: "nexaFilePreview" });

  constructor() {
    const element = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;
    afterRenderEffect((onCleanup) => {
      const file = this.file();
      if (typeof URL.createObjectURL !== "function") return;
      const url = URL.createObjectURL(file);
      element.src = url;
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }
}

/**
 * Choose files with a button, or drop or paste them.
 *
 *   <nexa-file-upload label="Photos" accept="image/*" multiple maxSize="2000000" [(value)]="files" />
 *
 * It keeps the list. Sending the files is up to you: with a <form> and `name`,
 * or yourself, with `fileState` to show how far it is.
 *
 * `nexaFileUploadIcon` on an element puts it in place of the arrow.
 */
@Component({
  selector: "nexa-file-upload",
  imports: [NEXA_DIALOG, NgTemplateOutlet, NexaFilePreview, NexaPathIcon],
  host: { "[class]": "className()" },
  template: `
    ${FIELD_LABEL}
    <div class="nexa-file-upload__zone" #zone [attr.data-dragging]="dragging() ? '' : null">
      <span class="nexa-file-upload__icon" aria-hidden="true">
        <ng-content select="[nexaFileUploadIcon]"><svg nexaPathIcon [d]="uploadPath" /></ng-content>
      </span>
      <span class="nexa-file-upload__title" [id]="ids().input + '-title'">
        @if (dragging()) {
          {{ texts().drop }}
        } @else if (variant() === "button") {
          <span class="nexa-file-upload__button-text">{{ texts().browse }}</span>
        } @else {
          {{ multiple() ? texts().titleMultiple : texts().title }}
          <span class="nexa-file-upload__browse">{{ texts().browse }}</span>
        }
      </span>
      @if (hintId()) {
        <span class="nexa-file-upload__hint" [id]="hintId()">{{ hint() }}</span>
      }
      <input
        #input
        type="file"
        class="nexa-file-upload__native"
        title=""
        [id]="ids().input"
        [attr.name]="name() ?? null"
        [attr.accept]="accept() ?? null"
        [multiple]="multiple()"
        [disabled]="native().disabled"
        [required]="native().required"
        [attr.aria-invalid]="native()['aria-invalid'] ?? null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-describedby]="allDescribedBy()"
        (change)="onNativeChange()"
        (blur)="onTouched()"
      />
    </div>
    @if (showError()) {
      <div class="nexa-input__footer">
        <p class="nexa-input__error" [id]="ids().error" [attr.role]="refusal() ? 'alert' : null">
          {{ shownError() }}
        </p>
      </div>
    } @else if (helperText()) {
      <div class="nexa-input__footer">
        <p class="nexa-input__helper" [id]="ids().helper">{{ helperText() }}</p>
      </div>
    }
    <ng-template #thumbPart let-item>
      @if (item.image) {
        <img class="nexa-file-upload__preview" alt="" [nexaFilePreview]="item.file" />
      } @else {
        <span class="nexa-file-upload__preview" aria-hidden="true">
          <svg nexaPathIcon [d]="filePath" />
        </span>
      }
    </ng-template>
    <ng-template #namePart let-item>
      @if (item.canOpen) {
        <button
          type="button"
          class="nexa-file-upload__name nexa-file-upload__open"
          [title]="item.file.name"
          [attr.aria-label]="texts().preview + ' ' + item.file.name"
          (click)="open(item.file)"
        >
          {{ item.file.name }}
        </button>
      } @else {
        <span class="nexa-file-upload__name" [title]="item.file.name">{{ item.file.name }}</span>
      }
    </ng-template>
    <ng-template #progressPart let-item>
      <progress
        class="nexa-file-upload__progress"
        max="100"
        [attr.value]="item.progress ?? null"
        [attr.aria-label]="texts().uploading + ' ' + item.file.name"
      ></progress>
    </ng-template>
    <ng-template #removePart let-item>
      <button
        type="button"
        class="nexa-file-upload__remove"
        [attr.aria-label]="texts().remove + ' ' + item.file.name"
        [disabled]="native().disabled"
        (click)="remove(item.file)"
      >
        <svg nexaPathIcon [d]="clearPath" />
      </button>
    </ng-template>

    @if (countShown() && items().length > 0) {
      <div class="nexa-file-upload__summary">
        <span>{{ summary() }}</span>
        <button
          type="button"
          class="nexa-file-upload__remove-all"
          [disabled]="native().disabled"
          (click)="remove()"
        >
          {{ texts().removeAll }}
        </button>
      </div>
    }
    @if (showList() && items().length > 0) {
      @if (view() === "table") {
        <div class="nexa-file-upload__table">
          <table [attr.aria-label]="texts().files">
            <thead>
              <tr>
                <th scope="col">{{ texts().name }}</th>
                <th scope="col">{{ texts().kind }}</th>
                <th scope="col">{{ texts().size }}</th>
                @if (fileState()) {
                  <th scope="col">{{ texts().status }}</th>
                }
                <td></td>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.file) {
                <tr class="nexa-file-upload__file" [attr.data-status]="item.status">
                  <td>
                    <span class="nexa-file-upload__cell">
                      <ng-container *ngTemplateOutlet="thumbPart; context: { $implicit: item }" />
                      <ng-container *ngTemplateOutlet="namePart; context: { $implicit: item }" />
                    </span>
                  </td>
                  <td>{{ item.kind }}</td>
                  <td>{{ item.size }}</td>
                  @if (fileState()) {
                    <td>
                      @if (item.status === "uploading") {
                        <ng-container *ngTemplateOutlet="progressPart; context: { $implicit: item }" />
                      } @else {
                        <span class="nexa-file-upload__meta">{{ item.statusText }}</span>
                      }
                    </td>
                  }
                  <td><ng-container *ngTemplateOutlet="removePart; context: { $implicit: item }" /></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <ul class="nexa-file-upload__list" [attr.aria-label]="texts().files">
          @for (item of items(); track item.file) {
            <li class="nexa-file-upload__file" [attr.data-status]="item.status">
              @if (view() !== "names") {
                <ng-container *ngTemplateOutlet="thumbPart; context: { $implicit: item }" />
              }
              <span class="nexa-file-upload__details">
                <ng-container *ngTemplateOutlet="namePart; context: { $implicit: item }" />
                @if (view() !== "names" || item.failed) {
                  <span class="nexa-file-upload__meta">{{ item.meta }}</span>
                }
                @if (item.status === "uploading") {
                  <ng-container *ngTemplateOutlet="progressPart; context: { $implicit: item }" />
                }
              </span>
              <ng-container *ngTemplateOutlet="removePart; context: { $implicit: item }" />
            </li>
          }
        </ul>
      }
    }
    @if (preview()) {
      <nexa-dialog
        size="lg"
        [closeLabel]="texts().closePreview"
        [open]="opened() !== null"
        (openChange)="$event || opened.set(null)"
      >
        @if (opened(); as file) {
          <h2 nexaDialogTitle class="nexa-file-preview__title">{{ file.name }}</h2>
          <!-- The focus starts outside a PDF: inside it, Escape goes to the browser's own viewer. -->
          <div
            nexaDialogBody
            class="nexa-file-preview"
            [attr.data-autofocus]="openedKind() === 'pdf' ? '' : null"
            [attr.tabindex]="openedKind() === 'pdf' ? -1 : null"
          >
            @switch (openedKind()) {
              @case ("image") {
                <img [alt]="file.name" [nexaFilePreview]="file" />
              }
              @case ("video") {
                <video controls [attr.aria-label]="file.name" [nexaFilePreview]="file"></video>
              }
              @case ("audio") {
                <audio controls [attr.aria-label]="file.name" [nexaFilePreview]="file"></audio>
              }
              @case ("pdf") {
                <iframe [title]="file.name" [nexaFilePreview]="file"></iframe>
              }
              @default {
                <pre class="nexa-file-preview__text" tabindex="0">{{ openedText() }}</pre>
              }
            }
          </div>
        }
      </nexa-dialog>
    }
  `,
})
export class NexaFileUpload extends NexaField {
  /** A big area to drop files on, or only a button. */
  readonly variant = input<FileUploadVariant>("dropzone");
  /** How the chosen files look: with details, only names, big pictures, or a table. */
  readonly view = input<FileUploadView>("list");
  readonly fullWidth = input(false, { transform: booleanAttribute });
  /** Kinds of files, as in HTML: "image/*,.pdf". */
  readonly accept = input<string>();
  /** More than one file. */
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly maxFiles = input(undefined, { transform: optionalNumber });
  /** Sizes in bytes. 2 MB is 2_000_000. */
  readonly maxSize = input(undefined, { transform: optionalNumber });
  readonly minSize = input(undefined, { transform: optionalNumber });
  /** Return a text that says why a file can't be added, or null when it is fine. */
  readonly validate = input<(file: File) => string | null | undefined>();
  /** How far the sending of a file is: `{ status: "uploading", progress: 40 }`. */
  readonly fileState = input<(file: File) => FileState | undefined>();
  /** Show the list of chosen files. */
  readonly showList = input(true, { transform: booleanAttribute });
  /** Click on a file to see it: pictures, video, sound, PDF and text. */
  readonly preview = input(false, { transform: booleanAttribute });
  /** Show "2 of 5 files" and a button to remove all. Default: when there is a `maxFiles`. */
  readonly showCount = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });
  /** Small text in the zone, such as "PNG or JPG, at most 2 MB". */
  readonly hint = input<string>();
  /** Replace texts, e.g. to translate them. */
  readonly labels = input<Partial<FileUploadLabels>>();
  /** Language for the sizes, such as "nl-NL". */
  readonly locale = input<string>();

  /** The files. Supports `[(value)]`. */
  readonly value = model<readonly File[]>([]);
  /** Files that were refused, and why. The texts are shown by themselves. */
  readonly rejected = output<RejectedFile<File>[]>();

  protected readonly uploadPath = FILE_UPLOAD_ICON_PATH;
  protected readonly filePath = FILE_ICON_PATH;
  protected readonly clearPath = LISTBOX_CLEAR_ICON_PATH;
  protected readonly dragging = signal(false);
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>("input");
  private readonly zone = viewChild.required<ElementRef<HTMLElement>>("zone");

  private readonly rules = computed<FileUploadRules<File>>(() => ({
    accept: this.accept(),
    multiple: this.multiple(),
    maxFiles: this.maxFiles(),
    maxSize: this.maxSize(),
    minSize: this.minSize(),
    validate: this.validate(),
  }));
  protected readonly texts = computed(() => resolveOptions(FILE_UPLOAD_LABELS, this.labels()));
  protected readonly className = computed(() =>
    getFileUploadClassName({
      ...this.field(),
      variant: this.variant(),
      view: this.view(),
      fullWidth: this.fullWidth(),
    }),
  );
  protected readonly hintId = computed(() =>
    this.hint() && this.variant() === "dropzone" ? `${this.ids().input}-hint` : null,
  );
  protected readonly labelledBy = computed(() => {
    const titleId = `${this.ids().input}-title`;
    if (this.label()) return `${this.ids().label} ${titleId}`;
    return this.ariaLabel() ? null : titleId;
  });
  protected readonly allDescribedBy = computed(
    () => [this.hintId(), this.describedBy()].filter(Boolean).join(" ") || null,
  );
  protected readonly items = computed(() =>
    this.value().map((file) => {
      const { status = "ready", progress, error } = this.fileState()?.(file) ?? {};
      const size = formatFileSize(file.size, this.locale());
      const { done, ready } = this.texts();
      const failed = status === "error" && !!error;
      return {
        file,
        status,
        progress,
        size,
        failed,
        meta: failed ? error : status === "done" ? `${size} · ${done}` : size,
        statusText: status === "error" ? error : status === "done" ? done : ready,
        kind: getFileKindLabel(file),
        image: isImageFile(file),
        canOpen: this.preview() && getFilePreviewKind(file) !== null,
      };
    }),
  );
  protected readonly countShown = computed(
    () => this.showCount() ?? (this.multiple() && this.maxFiles() !== undefined),
  );
  protected readonly summary = computed(() =>
    getFileSummary(this.value(), this.multiple() ? this.maxFiles() : undefined, this.texts(), this.locale()),
  );
  /** The file in the dialog. */
  protected readonly opened = signal<File | null>(null);
  protected readonly openedText = signal("");
  protected readonly openedKind = computed(() => {
    const file = this.opened();
    return file && getFilePreviewKind(file);
  });

  constructor() {
    super();
    // The native field holds the same files, for plain forms and `required`.
    afterRenderEffect(() => syncFileInput(this.input().nativeElement, this.value()));
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const detach = attachDropzone(this.zone().nativeElement, {
        isDisabled: () => this.locked(),
        onDragChange: (dragging) => this.dragging.set(dragging),
        onFiles: (files) => this.add(Array.from(files as ArrayLike<File>)),
      });
      destroyRef.onDestroy(detach);
    });
  }

  focus(): void {
    this.input().nativeElement.focus();
  }

  writeValue(value: unknown): void {
    this.value.set(Array.isArray(value) ? value : []);
    this.refusal.set("");
  }

  protected onNativeChange(): void {
    this.add(Array.from(this.input().nativeElement.files ?? []));
  }

  protected open(file: File): void {
    this.opened.set(file);
    this.openedText.set("");
    if (getFilePreviewKind(file) !== "text") return;
    void file
      .slice(0, FILE_PREVIEW_TEXT_LIMIT)
      .text()
      .then((text) => this.opened() === file && this.openedText.set(text));
  }

  /** One file, or all of them. */
  protected remove(file?: File): void {
    this.refusal.set("");
    this.change(file ? this.value().filter((other) => other !== file) : []);
    this.focus();
  }

  private add(incoming: readonly File[]): void {
    const { files, added, rejected } = addFiles(
      this.value(),
      incoming,
      this.rules(),
      this.labels(),
      this.locale(),
    );
    this.refusal.set(getRejectionMessages(rejected).join(". "));
    if (added.length) this.change(files);
    if (rejected.length) this.rejected.emit(rejected);
    // The browser put only the new files in its field; when our list didn't change, nothing else corrects that.
    syncFileInput(this.input().nativeElement, files);
  }

  private change(files: readonly File[]): void {
    this.value.set(files);
    this.onChange(files);
  }
}
