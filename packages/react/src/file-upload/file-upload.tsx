import {
  FILE_ICON_PATH,
  FILE_PREVIEW_TEXT_LIMIT,
  FILE_UPLOAD_ICON_PATH,
  FILE_UPLOAD_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  addFiles,
  attachDropzone,
  cx,
  formatFileSize,
  getFileKindLabel,
  getFilePreviewKind,
  getFileSummary,
  getFileUploadClassName,
  getInputIds,
  getInputNativeAttributes,
  getRejectionMessages,
  isImageFile,
  resolveOptions,
  showsInputError,
  syncFileInput,
  type FileState,
  type FileUploadLabels,
  type FileUploadOptions,
  type FileUploadRules,
  type RejectedFile,
} from "@nexa-ui/core";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { Dialog, DialogBody, DialogContent, DialogTitle } from "../dialog/dialog";
import { PathIcon } from "../utils/icon";
import { mergeRefs } from "../utils/merge-refs";
import { useControllableState } from "../utils/use-controllable-state";
import { useLatest } from "../utils/use-latest";

type NativeProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "accept" | "multiple" | "disabled" | "required"
>;

export interface FileUploadProps extends NativeProps, FileUploadOptions, FileUploadRules<File> {
  /** Controlled list of files. */
  value?: readonly File[];
  defaultValue?: readonly File[];
  onValueChange?: (files: readonly File[]) => void;
  /** Files that were refused, and why. The texts are shown by themselves. */
  onReject?: (rejected: RejectedFile<File>[]) => void;
  /** How far the sending of a file is: `{ status: "uploading", progress: 40 }`. */
  fileState?: (file: File) => FileState | undefined;
  /** Show the list of chosen files. */
  showList?: boolean;
  /** Click on a file to see it: pictures, video, sound, PDF and text. */
  preview?: boolean;
  /** Show "2 of 5 files" and a button to remove all. Default: when there is a `maxFiles`. */
  showCount?: boolean;
  label?: ReactNode;
  helperText?: ReactNode;
  /** Shown instead of the helper text while `invalid` is true. */
  errorText?: ReactNode;
  /** Small text in the zone, such as "PNG or JPG, at most 2 MB". */
  hint?: ReactNode;
  /** Replaces the arrow in the zone. */
  icon?: ReactNode;
  /** Replace texts, e.g. to translate them. */
  labels?: Partial<FileUploadLabels>;
  /** Language for the sizes, such as "nl-NL". */
  locale?: string;
  /** Ref to the native file field. */
  ref?: Ref<HTMLInputElement>;
}

const NO_FILES: readonly File[] = [];

/**
 * Choose files with a button, or drop or paste them.
 *
 *   <FileUpload label="Photos" accept="image/*" multiple maxSize={2_000_000} onValueChange={setFiles} />
 *
 * It keeps the list. Sending the files is up to you: with a `<form>` and `name`,
 * or yourself, with `fileState` to show how far it is.
 */
export function FileUpload({
  variant = "dropzone",
  view = "list",
  size,
  disabled,
  required,
  invalid,
  fullWidth,
  accept,
  multiple,
  maxFiles,
  maxSize,
  minSize,
  validate,
  value: valueProp,
  defaultValue = NO_FILES,
  onValueChange,
  onReject,
  fileState,
  showList = true,
  preview = false,
  showCount = multiple && maxFiles !== undefined,
  label,
  helperText,
  errorText,
  hint,
  icon,
  labels,
  locale,
  className,
  id,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: FileUploadProps) {
  const rules: FileUploadRules<File> = { accept, multiple, maxFiles, maxSize, minSize, validate };
  const texts = resolveOptions(FILE_UPLOAD_LABELS, labels);
  const [files, setFiles] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const [refusals, setRefusals] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [opened, setOpened] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const zoneRef = useRef<HTMLDivElement>(null);

  const options: FileUploadOptions = {
    variant,
    view,
    size,
    disabled,
    required,
    invalid: invalid || refusals.length > 0,
    fullWidth,
  };
  const field = { size, disabled, required, invalid: options.invalid };
  const error = refusals.length > 0 ? refusals.join(". ") : errorText;
  const parts = { helperText: helperText != null, errorText: error != null };
  const ids = getInputIds(useId());
  if (id) ids.input = id;
  const native = getInputNativeAttributes(field, ids, parts);
  const titleId = `${ids.input}-title`;
  const hintId = `${ids.input}-hint`;

  // The native field holds the same files, for plain forms and `required`.
  useLayoutEffect(() => syncFileInput(inputRef.current!, files), [files]);

  const add = (incoming: readonly File[]) => {
    const result = addFiles(files, incoming, rules, labels, locale);
    setFiles(result.files);
    setRefusals(getRejectionMessages(result.rejected));
    if (result.rejected.length) onReject?.(result.rejected);
    // The browser put only the new files in its field; when our list didn't change, nothing else corrects that.
    syncFileInput(inputRef.current!, result.files);
  };
  const remove = (file?: File) => {
    setFiles(file ? files.filter((other) => other !== file) : NO_FILES);
    setRefusals([]);
    inputRef.current?.focus();
  };

  const latest = useLatest({ add, disabled });
  useEffect(
    () =>
      attachDropzone(zoneRef.current!, {
        isDisabled: () => !!latest.current.disabled,
        onDragChange: setDragging,
        onFiles: (dropped) => latest.current.add(Array.from(dropped as ArrayLike<File>)),
      }),
    [latest],
  );

  const keyOf = (file: File, index: number) => `${file.name}-${file.size}-${file.lastModified}-${index}`;
  const partsOf = (file: File): FileParts => ({
    file,
    state: fileState?.(file) ?? {},
    texts,
    locale,
    disabled,
    onOpen: preview && getFilePreviewKind(file) ? () => setOpened(file) : undefined,
    onRemove: () => remove(file),
  });

  return (
    <div className={cx(getFileUploadClassName(options), className)}>
      {label != null && (
        <label className="nexa-input__label" id={ids.label} htmlFor={ids.input}>
          {label}
          {required && (
            <span className="nexa-input__required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className="nexa-file-upload__zone" ref={zoneRef} data-dragging={dragging ? "" : undefined}>
        <span className="nexa-file-upload__icon" aria-hidden="true">
          {icon ?? <PathIcon d={FILE_UPLOAD_ICON_PATH} />}
        </span>
        <span className="nexa-file-upload__title" id={titleId}>
          {dragging ? (
            texts.drop
          ) : variant === "button" ? (
            <span className="nexa-file-upload__button-text">{texts.browse}</span>
          ) : (
            <>
              {multiple ? texts.titleMultiple : texts.title}{" "}
              <span className="nexa-file-upload__browse">{texts.browse}</span>
            </>
          )}
        </span>
        {hint != null && variant === "dropzone" && (
          <span className="nexa-file-upload__hint" id={hintId}>
            {hint}
          </span>
        )}
        <input
          aria-labelledby={
            label != null ? `${ids.label} ${titleId}` : rest["aria-label"] ? undefined : titleId
          }
          {...rest}
          {...native}
          type="file"
          ref={mergedRef}
          className="nexa-file-upload__native"
          // The browser's own tooltip says "No file chosen", also when there are files.
          title=""
          aria-describedby={
            cx(
              hint != null && variant === "dropzone" && hintId,
              native["aria-describedby"],
              ariaDescribedBy,
            ) || undefined
          }
          accept={accept}
          multiple={multiple}
          onChange={(event) => add(Array.from(event.target.files ?? []))}
        />
      </div>
      {(showsInputError(field, parts) || helperText != null) && (
        <div className="nexa-input__footer">
          {showsInputError(field, parts) ? (
            <p className="nexa-input__error" id={ids.error} role={refusals.length > 0 ? "alert" : undefined}>
              {error}
            </p>
          ) : (
            <p className="nexa-input__helper" id={ids.helper}>
              {helperText}
            </p>
          )}
        </div>
      )}
      {showCount && files.length > 0 && (
        <div className="nexa-file-upload__summary">
          <span>{getFileSummary(files, multiple ? maxFiles : undefined, texts, locale)}</span>
          <button
            type="button"
            className="nexa-file-upload__remove-all"
            disabled={disabled}
            onClick={() => remove()}
          >
            {texts.removeAll}
          </button>
        </div>
      )}
      {showList && files.length > 0 && view !== "table" && (
        <ul className="nexa-file-upload__list" aria-label={texts.files}>
          {files.map((file, index) => (
            <FileItem key={keyOf(file, index)} {...partsOf(file)} namesOnly={view === "names"} />
          ))}
        </ul>
      )}
      {showList && files.length > 0 && view === "table" && (
        <div className="nexa-file-upload__table">
          <table aria-label={texts.files}>
            <thead>
              <tr>
                <th scope="col">{texts.name}</th>
                <th scope="col">{texts.kind}</th>
                <th scope="col">{texts.size}</th>
                {fileState && <th scope="col">{texts.status}</th>}
                <td />
              </tr>
            </thead>
            <tbody>
              {files.map((file, index) => (
                <FileRow key={keyOf(file, index)} {...partsOf(file)} showStatus={!!fileState} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {preview && (
        <Dialog open={opened !== null} onOpenChange={(open) => !open && setOpened(null)}>
          {opened && (
            <DialogContent size="lg" closeLabel={texts.closePreview}>
              <DialogTitle className="nexa-file-preview__title">{opened.name}</DialogTitle>
              <DialogBody
                className="nexa-file-preview"
                // The focus starts outside the PDF: inside it, Escape goes to the browser's own viewer.
                {...(getFilePreviewKind(opened) === "pdf" && { "data-autofocus": "", tabIndex: -1 })}
              >
                <FilePreview file={opened} />
              </DialogBody>
            </DialogContent>
          )}
        </Dialog>
      )}
    </div>
  );
}

/** Gives an element a file to show, and gives the memory back afterwards. */
function useFileSource<E extends HTMLElement & { src: string }>(file: File): RefObject<E | null> {
  const ref = useRef<E>(null);
  useEffect(() => {
    if (!ref.current || typeof URL.createObjectURL !== "function") return;
    const url = URL.createObjectURL(file);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return ref;
}

function FilePreview({ file }: { file: File }) {
  const kind = getFilePreviewKind(file);
  const media = useFileSource<HTMLImageElement & HTMLVideoElement & HTMLIFrameElement>(file);
  const [text, setText] = useState("");
  useEffect(() => {
    if (kind !== "text") return;
    let current = true;
    void file
      .slice(0, FILE_PREVIEW_TEXT_LIMIT)
      .text()
      .then((content) => current && setText(content));
    return () => {
      current = false;
    };
  }, [file, kind]);

  if (kind === "image") return <img ref={media} alt={file.name} />;
  if (kind === "video") return <video ref={media} controls aria-label={file.name} />;
  if (kind === "audio") return <audio ref={media} controls aria-label={file.name} />;
  if (kind === "pdf") return <iframe ref={media} title={file.name} />;
  return (
    <pre className="nexa-file-preview__text" tabIndex={0}>
      {text}
    </pre>
  );
}

interface FileParts {
  file: File;
  state: FileState;
  texts: FileUploadLabels;
  locale?: string;
  disabled?: boolean;
  /** Only when the file can be shown. */
  onOpen?: () => void;
  onRemove: () => void;
}

function FileThumb({ file }: { file: File }) {
  const image = useFileSource<HTMLImageElement>(file);
  return isImageFile(file) ? (
    <img className="nexa-file-upload__preview" ref={image} alt="" />
  ) : (
    <span className="nexa-file-upload__preview" aria-hidden="true">
      <PathIcon d={FILE_ICON_PATH} />
    </span>
  );
}

function FileName({ file, texts, onOpen }: FileParts) {
  return onOpen ? (
    <button
      type="button"
      className="nexa-file-upload__name nexa-file-upload__open"
      title={file.name}
      aria-label={`${texts.preview} ${file.name}`}
      onClick={onOpen}
    >
      {file.name}
    </button>
  ) : (
    <span className="nexa-file-upload__name" title={file.name}>
      {file.name}
    </span>
  );
}

function FileProgress({ file, state, texts }: FileParts) {
  return state.status === "uploading" ? (
    <progress
      className="nexa-file-upload__progress"
      max={100}
      value={state.progress}
      aria-label={`${texts.uploading} ${file.name}`}
    />
  ) : null;
}

function FileRemove({ file, texts, disabled, onRemove }: FileParts) {
  return (
    <button
      type="button"
      className="nexa-file-upload__remove"
      aria-label={`${texts.remove} ${file.name}`}
      disabled={disabled}
      onClick={onRemove}
    >
      <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
    </button>
  );
}

function FileItem({ namesOnly, ...parts }: FileParts & { namesOnly: boolean }) {
  const { file, state, texts, locale } = parts;
  const { status = "ready", error } = state;
  const failed = status === "error" && error;
  return (
    <li className="nexa-file-upload__file" data-status={status}>
      {!namesOnly && <FileThumb file={file} />}
      <span className="nexa-file-upload__details">
        <FileName {...parts} />
        {(!namesOnly || failed) && (
          <span className="nexa-file-upload__meta">
            {failed ? error : cx(formatFileSize(file.size, locale), status === "done" && `· ${texts.done}`)}
          </span>
        )}
        <FileProgress {...parts} />
      </span>
      <FileRemove {...parts} />
    </li>
  );
}

function FileRow({ showStatus, ...parts }: FileParts & { showStatus: boolean }) {
  const { file, state, texts, locale } = parts;
  const { status = "ready", error } = state;
  return (
    <tr className="nexa-file-upload__file" data-status={status}>
      <td>
        <span className="nexa-file-upload__cell">
          <FileThumb file={file} />
          <FileName {...parts} />
        </span>
      </td>
      <td>{getFileKindLabel(file)}</td>
      <td>{formatFileSize(file.size, locale)}</td>
      {showStatus && (
        <td>
          {status === "uploading" ? (
            <FileProgress {...parts} />
          ) : (
            <span className="nexa-file-upload__meta">
              {status === "error" ? error : status === "done" ? texts.done : texts.ready}
            </span>
          )}
        </td>
      )}
      <td>
        <FileRemove {...parts} />
      </td>
    </tr>
  );
}
