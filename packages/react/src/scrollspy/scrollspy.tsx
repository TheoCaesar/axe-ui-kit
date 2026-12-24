import {
  SCROLLSPY_CLASS,
  SCROLLSPY_LABEL,
  attachScrollspy,
  createScroller,
  cx,
  getScrollspyClassName,
  isPlainClick,
  scrollToSection,
  type ScrollspyItemInput,
  type ScrollspyOptions,
} from "@nexa-ui/core";
import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { getElement, type ElementSource } from "../utils/element-source";
import { useLatest } from "../utils/use-latest";

export interface ScrollspyProps extends ScrollspyOptions, Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The headings: `value` is the `id` of the element on the page. */
  items: readonly ScrollspyItemInput[];
  /** A visible title above the links. */
  title?: ReactNode;
  /** The name for screen readers. */
  label?: string;
  /** The box that scrolls, or a ref to it. Default: the page. */
  container?: ElementSource;
  /** Room at the top in px, for example for a Navbar that sticks there. */
  offset?: number;
  /** Puts the section in the address, so it can be shared. */
  updateHash?: boolean;
  onValueChange?: (value: string | null) => void;
  ref?: Ref<HTMLElement>;
}

/** The headings of a page as links. The one you are reading is marked. */
export function Scrollspy({
  items,
  title,
  label = SCROLLSPY_LABEL,
  container,
  offset,
  updateHash = false,
  onValueChange,
  variant,
  size,
  orientation,
  className,
  ...rest
}: ScrollspyProps) {
  const [current, setCurrent] = useState<string | null>(null);
  const latest = useLatest({ items, offset, onValueChange, current });
  const change = useCallback(
    (value: string | null) => {
      if (value === latest.current.current) return;
      setCurrent(value);
      latest.current.onValueChange?.(value);
    },
    [latest],
  );
  useEffect(
    () =>
      attachScrollspy({
        doc: document,
        scroller: createScroller(document, getElement(container)),
        getItems: () => latest.current.items,
        getOffset: () => latest.current.offset,
        onChange: change,
      }),
    [container, latest, change],
  );
  const go = (event: MouseEvent, value: string) => {
    if (!isPlainClick(event)) return;
    if (!scrollToSection(document, createScroller(document, getElement(container)), value, offset)) return;
    event.preventDefault();
    if (updateHash) history.pushState(null, "", `#${encodeURIComponent(value)}`);
  };
  return (
    <nav
      aria-label={label}
      {...rest}
      className={cx(getScrollspyClassName({ variant, size, orientation }), className)}
    >
      {title && <p className={`${SCROLLSPY_CLASS}__title`}>{title}</p>}
      <ul className={`${SCROLLSPY_CLASS}__list`}>
        {items.map((item) => (
          <li key={item.value}>
            <a
              className={`${SCROLLSPY_CLASS}__link`}
              href={`#${encodeURIComponent(item.value)}`}
              aria-current={item.value === current ? "location" : undefined}
              data-label={item.label}
              style={{ "--nexa-level": item.level ?? 1 } as CSSProperties}
              onClick={(event) => go(event, item.value)}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
