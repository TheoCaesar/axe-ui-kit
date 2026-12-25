import {
  PAUSE_ICON_PATH,
  PLAY_ICON_PATH,
  RATE_TICKER_LABELS,
  VISUALLY_HIDDEN_CLASS,
  cx,
  getFinanceBoxClassName,
  getRateTickerItem,
  type FinanceBoxOptions,
  type RateTickerItem,
  type RateTickerLabels,
  type RateTickerVariant,
} from "@nexa-ui/core";
import { useState, type CSSProperties, type HTMLAttributes, type Ref } from "react";
import { Button } from "../button/button";
import { PathIcon } from "../utils/icon";
import { Sparkline } from "./sparkline";

export interface RateTickerProps
  extends Omit<FinanceBoxOptions, "variant">, Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: readonly RateTickerItem[];
  /** "scroll" moves by itself, "row" you scroll yourself, "grid" shows all at once. */
  layout?: RateTickerVariant;
  variant?: FinanceBoxOptions["variant"];
  /** Seconds for one time round. */
  duration?: number;
  /** Makes every rate a button. */
  onSelect?: (item: RateTickerItem) => void;
  locale?: string;
  labels?: Partial<RateTickerLabels>;
  ref?: Ref<HTMLDivElement>;
}

/**
 * Rates or prices with how much they changed. It stops when you point at it, and there is a button to pause it.
 *
 *   <RateTicker items={[{ id: "eurusd", label: "EUR/USD", value: 1.0842, change: 0.32 }]} />
 */
export function RateTicker({
  items,
  layout = "scroll",
  variant,
  bordered,
  duration = 40,
  onSelect,
  locale,
  labels,
  className,
  style,
  ...rest
}: RateTickerProps) {
  const texts = { ...RATE_TICKER_LABELS, ...labels };
  const [paused, setPaused] = useState(false);
  const list = (copy: boolean) => (
    <ul className="nexa-ticker__list" role="list" aria-hidden={copy || undefined} inert={copy}>
      {items.map((item) => {
        const view = getRateTickerItem(item, locale, labels);
        const content = (
          <>
            <span className="nexa-ticker__label">{item.label}</span>
            <span className="nexa-ticker__value">{view.value}</span>
            {view.change && (
              <span className={`nexa-ticker__change nexa-ticker__change--${view.trend}`}>
                <span aria-hidden="true">{view.arrow}</span>
                <span className={VISUALLY_HIDDEN_CLASS}>{view.direction} </span>
                {view.change}
              </span>
            )}
            {item.history && <Sparkline data={item.history} />}
          </>
        );
        return (
          <li key={item.id}>
            {onSelect ? (
              <button
                type="button"
                className="nexa-ticker__item nexa-ticker__item--pressable"
                onClick={() => onSelect(item)}
              >
                {content}
              </button>
            ) : (
              <span className="nexa-ticker__item">{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
  return (
    <div
      role="group"
      aria-label={texts.title}
      {...rest}
      className={cx(
        getFinanceBoxClassName("ticker", { variant, bordered }),
        `nexa-ticker--${layout}`,
        paused && "nexa-ticker--paused",
        className,
      )}
      style={{ "--nexa-ticker-duration": `${duration}s`, ...style } as CSSProperties}
    >
      {/* The row can be scrolled with the keyboard. */}
      <div className="nexa-ticker__view" tabIndex={layout === "row" && !onSelect ? 0 : undefined}>
        <div className="nexa-ticker__track">
          {list(false)}
          {layout === "scroll" && list(true)}
        </div>
      </div>
      {layout === "scroll" && (
        <Button
          className="nexa-ticker__pause"
          size="sm"
          variant="ghost"
          iconOnly
          aria-label={paused ? texts.play : texts.pause}
          onClick={() => setPaused(!paused)}
        >
          <PathIcon d={paused ? PLAY_ICON_PATH : PAUSE_ICON_PATH} />
        </Button>
      )}
    </div>
  );
}
