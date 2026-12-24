import {
  ACCORDION_CHEVRON_ICON_PATH,
  cx,
  getAccordionClassName,
  getAccordionHeadingAttributes,
  getAccordionItemIds,
  getAccordionItemState,
  getAccordionPanelAttributes,
  getAccordionTriggerAttributes,
  handleAccordionKeyDown,
  toggleAccordionValue,
  type AccordionItemIds,
  type AccordionItemState,
  type AccordionOptions,
} from "@nexa-ui/core";
import {
  createContext,
  useContext,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { PathIcon } from "../utils/icon";
import { useControllableState } from "../utils/use-controllable-state";

interface AccordionContextValue {
  options: AccordionOptions;
  open: readonly string[];
  toggle: (item: string) => void;
}
const AccordionContext = createContext<AccordionContextValue | null>(null);

interface AccordionItemContextValue {
  value: string;
  state: AccordionItemState;
  ids: AccordionItemIds;
}
const AccordionItemContext = createContext<AccordionItemContextValue | null>(null);

function useAccordion(component: string): AccordionContextValue {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <Accordion>.`);
  return ctx;
}
function useAccordionItem(component: string): AccordionItemContextValue {
  const ctx = useContext(AccordionItemContext);
  if (!ctx) throw new Error(`<${component}> must be used inside <AccordionItem>.`);
  return ctx;
}

export interface AccordionProps
  extends AccordionOptions, Omit<HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  /** Controlled list of open items (a list, also when only one can be open). */
  value?: readonly string[];
  /** Items open at the start when uncontrolled. */
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  ref?: Ref<HTMLDivElement>;
}

const NONE: readonly string[] = [];

/**
 *   <Accordion defaultValue={["shipping"]}>
 *     <AccordionItem value="shipping">
 *       <AccordionTrigger>Shipping</AccordionTrigger>
 *       <AccordionContent>…</AccordionContent>
 *     </AccordionItem>
 *   </Accordion>
 *
 * One item is open at a time; `multiple` allows more. Closed content stays
 * mounted, so forms inside keep what was typed.
 */
export function Accordion({
  variant,
  size,
  chevronPosition,
  bordered,
  multiple,
  collapsible,
  disabled,
  headingLevel,
  value,
  defaultValue = NONE,
  onValueChange,
  className,
  onKeyDown,
  ...rest
}: AccordionProps) {
  const options = { variant, size, chevronPosition, bordered, multiple, collapsible, disabled, headingLevel };
  const [open, setOpen] = useControllableState({ value, defaultValue, onChange: onValueChange });
  const context: AccordionContextValue = {
    options,
    open,
    toggle: (item) => setOpen(toggleAccordionValue(open, item, options)),
  };
  return (
    <AccordionContext.Provider value={context}>
      <div
        {...rest}
        className={cx(getAccordionClassName(options), className)}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented) handleAccordionKeyDown(event, event.currentTarget);
        }}
      />
    </AccordionContext.Provider>
  );
}

export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  /** Unique within the accordion. */
  value: string;
  disabled?: boolean;
}

export function AccordionItem({ value, disabled, className, ...props }: AccordionItemProps) {
  const { open, options } = useAccordion("AccordionItem");
  const state = getAccordionItemState(open, value, options, disabled);
  const ids = getAccordionItemIds(useId());
  return (
    <AccordionItemContext.Provider value={{ value, state, ids }}>
      <div
        {...props}
        className={cx("nexa-accordion__item", className)}
        data-state={state.open ? "open" : "closed"}
      />
    </AccordionItemContext.Provider>
  );
}

export interface AccordionTriggerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "disabled"
> {
  /** Decorative icon before the title. */
  icon?: ReactNode;
  /** Smaller text under the title. */
  description?: ReactNode;
  /** Replaces the chevron. It turns by 180° when the item opens. */
  chevron?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

/** The heading that opens and closes its item. */
export function AccordionTrigger({
  icon,
  description,
  chevron,
  className,
  onClick,
  children,
  ...props
}: AccordionTriggerProps) {
  const { options, toggle } = useAccordion("AccordionTrigger");
  const { value, state, ids } = useAccordionItem("AccordionTrigger");
  return (
    <div className="nexa-accordion__heading" {...getAccordionHeadingAttributes(options)}>
      <button
        {...props}
        {...getAccordionTriggerAttributes(state, ids)}
        className={cx("nexa-accordion__trigger", className)}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) toggle(value);
        }}
      >
        {icon != null && (
          <span className="nexa-accordion__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="nexa-accordion__text">
          {children}
          {description != null && <span className="nexa-accordion__description">{description}</span>}
        </span>
        <span className="nexa-accordion__chevron" aria-hidden="true">
          {chevron ?? <PathIcon d={ACCORDION_CHEVRON_ICON_PATH} />}
        </span>
      </button>
    </div>
  );
}

/** What the item shows when it is open. `className` and other props go to the padded inner element. */
export function AccordionContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { state, ids } = useAccordionItem("AccordionContent");
  return (
    <div className="nexa-accordion__panel" {...getAccordionPanelAttributes(state, ids)}>
      <div className="nexa-accordion__clip">
        <div {...props} className={cx("nexa-accordion__content", className)} />
      </div>
    </div>
  );
}
