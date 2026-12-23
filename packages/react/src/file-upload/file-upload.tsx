import {
  FILE_ICON_PATH,
  FILE_UPLOAD_ICON_PATH,
  FILE_UPLOAD_LABELS,
  LISTBOX_CLEAR_ICON_PATH,
  addFiles,
  attachDropzone,
  cx,
  formatFileSize,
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
} from "react";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const zoneRef = useRef<HTMLDivElement>(null);

  const options: FileUploadOptions = {
    variant,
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
  const remove = (file: File) => {
    setFiles(files.filter((other) => other !== file));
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
      {showList && files.length > 0 && (
        <ul className="nexa-file-upload__list" aria-label={texts.files}>
          {files.map((file, index) => (
            <FileItem
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              file={file}
              state={fileState?.(file) ?? {}}
              texts={texts}
              locale={locale}
              disabled={disabled}
              onRemove={() => remove(file)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function FileItem({
  file,
  state,
  texts,
  locale,
  disabled,
  onRemove,
}: {
  file: File;
  state: FileState;
  texts: FileUploadLabels;
  locale?: string;
  disabled?: boolean;
  onRemove: () => void;
}) {
  const { status = "ready", progress, error } = state;
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (!imageRef.current || typeof URL.createObjectURL !== "function") return;
    const url = URL.createObjectURL(file);
    imageRef.current.src = url;
    // Gives the memory back.
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <li className="nexa-file-upload__file" data-status={status}>
      {isImageFile(file) ? (
        <img className="nexa-file-upload__preview" ref={imageRef} alt="" />
      ) : (
        <span className="nexa-file-upload__preview" aria-hidden="true">
          <PathIcon d={FILE_ICON_PATH} />
        </span>
      )}
      <span className="nexa-file-upload__details">
        <span className="nexa-file-upload__name" title={file.name}>
          {file.name}
        </span>
        <span className="nexa-file-upload__meta">
          {status === "error" && error
            ? error
            : cx(formatFileSize(file.size, locale), status === "done" && `· ${texts.done}`)}
        </span>
        {status === "uploading" && (
          <progress
            className="nexa-file-upload__progress"
            max={100}
            value={progress}
            aria-label={`${texts.uploading} ${file.name}`}
          />
        )}
      </span>
      <button
        type="button"
        className="nexa-file-upload__remove"
        aria-label={`${texts.remove} ${file.name}`}
        disabled={disabled}
        onClick={onRemove}
      >
        <PathIcon d={LISTBOX_CLEAR_ICON_PATH} />
      </button>
    </li>
  );
}
