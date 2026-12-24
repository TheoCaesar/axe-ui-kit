import {
  COOKIE_CATEGORIES,
  COOKIE_NOTICE_CLASS,
  COOKIE_NOTICE_LABELS,
  COOKIE_STORAGE_KEY,
  cx,
  getCookieNoticeClassName,
  readCookieChoice,
  saveCookieChoice,
  type CookieCategoryInput,
  type CookieChoice,
  type CookieNoticeLabels,
  type CookieNoticeOptions,
} from "@nexa-ui/core";
import { useId, useState, useSyncExternalStore, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { Button } from "../button/button";
import { Switch } from "../switch/switch";

export interface CookieNoticeProps
  extends CookieNoticeOptions, Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** The kinds of cookies. The required ones are always on. */
  categories?: readonly CookieCategoryInput[];
  /** Called with the answer. Load your scripts here, and at the start with `readCookieChoice()`. */
  onDecide?: (choice: CookieChoice) => void;
  /** Shows it again, for a "Cookie settings" link. Default: only for people who have not answered. */
  open?: boolean;
  /** The name under which the browser remembers the answer. `null`: don't remember it. */
  storageKey?: string | null;
  /** Raise it when your use of cookies changes; everybody is then asked again. */
  version?: number;
  labels?: Partial<CookieNoticeLabels>;
  /** In place of the text, for example with a link to your privacy page. */
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}
const noSubscription = () => () => {};

/** Asks which cookies are fine, and remembers the answer. */
export function CookieNotice({
  categories = COOKIE_CATEGORIES,
  onDecide,
  open,
  storageKey = COOKIE_STORAGE_KEY,
  version = 1,
  labels,
  placement,
  bordered,
  className,
  children,
  ...rest
}: CookieNoticeProps) {
  const [decided, setDecided] = useState(false);
  // The server doesn't know the answer; showing nothing is better than a notice that flashes.
  const answered = useSyncExternalStore(
    noSubscription,
    () => readCookieChoice(storageKey, version) !== null,
    () => true,
  );
  if (!(open ?? !(decided || answered))) return null;
  return (
    <CookiePanel
      {...rest}
      {...{ categories, storageKey, version, labels }}
      className={cx(getCookieNoticeClassName({ placement, bordered }), className)}
      onDecide={(choice) => {
        setDecided(true);
        onDecide?.(choice);
      }}
    >
      {children}
    </CookiePanel>
  );
}

interface CookiePanelProps extends HTMLAttributes<HTMLElement> {
  categories: readonly CookieCategoryInput[];
  storageKey: string | null;
  version: number;
  labels?: Partial<CookieNoticeLabels>;
  onDecide: (choice: CookieChoice) => void;
}

/** Lives only while it is open, so it starts with the last answer every time. */
function CookiePanel({
  categories,
  storageKey,
  version,
  labels,
  onDecide,
  children,
  ...rest
}: CookiePanelProps) {
  const [choosing, setChoosing] = useState(false);
  const [accepted, setAccepted] = useState<string[]>(
    () => readCookieChoice(storageKey, version)?.accepted ?? [],
  );
  const titleId = useId();
  const texts = { ...COOKIE_NOTICE_LABELS, ...labels };
  const decide = (answer: readonly string[] | "all" | "necessary") =>
    onDecide(saveCookieChoice(categories, answer, { storageKey, version }));

  return (
    <section {...rest} aria-labelledby={titleId} data-choosing={choosing ? "" : undefined}>
      <div>
        <h2 id={titleId} className={`${COOKIE_NOTICE_CLASS}__title`}>
          {texts.title}
        </h2>
        <div className={`${COOKIE_NOTICE_CLASS}__text`}>{children ?? texts.text}</div>
      </div>
      {choosing && (
        <div className={`${COOKIE_NOTICE_CLASS}__choices`}>
          {categories.map(({ value, label, description, required = false }) => (
            <Switch
              key={value}
              size="sm"
              helperText={description}
              disabled={required}
              checked={required || accepted.includes(value)}
              onCheckedChange={(on) =>
                setAccepted((old) => (on ? [...old, value] : old.filter((other) => other !== value)))
              }
            >
              {label}
            </Switch>
          ))}
        </div>
      )}
      {/* The first two look the same on purpose: saying no must be as easy as saying yes. */}
      <div className={`${COOKIE_NOTICE_CLASS}__actions`}>
        <Button size="sm" onClick={() => decide("all")}>
          {texts.acceptAll}
        </Button>
        <Button size="sm" onClick={() => decide("necessary")}>
          {texts.onlyNecessary}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          aria-expanded={choosing ? undefined : false}
          onClick={() => (choosing ? decide(accepted) : setChoosing(true))}
        >
          {choosing ? texts.save : texts.choose}
        </Button>
      </div>
    </section>
  );
}
