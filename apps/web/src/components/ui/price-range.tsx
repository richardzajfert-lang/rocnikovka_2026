"use client";

import { formatPrice, type PriceRange as PriceRangeValue } from "@marketplace/shared";
import { useState } from "react";
import {
  PRICE_STEP,
  normalizeRange,
  parsePriceInput,
  type PriceBounds,
} from "@/lib/catalog/price-range";
import { cn } from "@/lib/cn";

interface PriceRangeProps {
  bounds: PriceBounds;
  value: PriceRangeValue;
  /** Called when the user finishes a change, not on every slider movement. */
  onCommit: (value: PriceRangeValue) => void;
}

/** Two price fields and a slider with two thumbs. */
export function PriceRange({ bounds, value, onCommit }: PriceRangeProps) {
  const [draft, setDraft] = useState(value);
  const [previousValue, setPreviousValue] = useState(value);
  // Follow changes from outside, e.g. after "Zrušit filtry".
  if (value.min !== previousValue.min || value.max !== previousValue.max) {
    setPreviousValue(value);
    setDraft(value);
  }

  const shown = normalizeRange(draft, bounds);
  const low = shown.min ?? bounds.min;
  const high = shown.max ?? bounds.max;

  function commit(range: PriceRangeValue) {
    const next = normalizeRange(range, bounds);
    setDraft(next);
    if (next.min !== value.min || next.max !== value.max) onCommit(next);
  }

  const share = (price: number) => (price - bounds.min) / (bounds.max - bounds.min);
  // The thumb is 24 px wide, so its center moves between 12 px and 100 % - 12 px.
  const position = (price: number) => `calc(12px + ${share(price)} * (100% - 24px))`;
  const slider = {
    min: bounds.min,
    max: bounds.max,
    step: PRICE_STEP,
    onPointerUp: () => commit(shown),
    onKeyUp: () => commit(shown),
    className: "range-thumb absolute inset-x-0 top-0 h-6 w-full",
  } as const;

  return (
    <div>
      <div className="flex items-center gap-2.5">
        <PriceField
          label="Cena od"
          price={low}
          onCommit={(min) => commit({ min, max: shown.max })}
        />
        <span aria-hidden="true">–</span>
        <PriceField
          label="Cena do"
          price={high}
          onCommit={(max) => commit({ min: shown.min, max })}
        />
      </div>
      <div className="relative mx-0.5 mt-2 -mb-1 h-6">
        <div className="absolute inset-x-1 top-2.5 h-1 rounded-pill bg-line" />
        <div
          className="absolute top-2.5 h-1 bg-ink"
          style={{ left: position(low), right: `calc(100% - ${position(high)})` }}
        />
        <input
          {...slider}
          type="range"
          aria-label="Nejnižší cena"
          aria-valuetext={formatPrice(low)}
          value={low}
          onChange={(event) =>
            setDraft({ min: Math.min(Number(event.target.value), high), max: shown.max })
          }
          // When both thumbs meet on the right, the left one must stay on top to be movable.
          className={cn(slider.className, share(low) > 0.5 && "z-1")}
        />
        <input
          {...slider}
          type="range"
          aria-label="Nejvyšší cena"
          aria-valuetext={formatPrice(high)}
          value={high}
          onChange={(event) =>
            setDraft({ min: shown.min, max: Math.max(Number(event.target.value), low) })
          }
        />
      </div>
    </div>
  );
}

interface PriceFieldProps {
  label: string;
  price: number;
  /** Receives `null` when the field was cleared. */
  onCommit: (price: number | null) => void;
}

function PriceField({ label, price, onCommit }: PriceFieldProps) {
  /** Text being typed; `null` shows the formatted price. */
  const [text, setText] = useState<string | null>(null);

  function finish() {
    if (text !== null) onCommit(parsePriceInput(text));
    setText(null);
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label={label}
      value={text ?? formatPrice(price)}
      onChange={(event) => setText(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key === "Enter") finish();
        if (event.key === "Escape") setText(null);
      }}
      className="min-h-10 w-full min-w-0 rounded-pill border border-ink bg-paper px-3.5 lg:text-small focus-visible:-outline-offset-2"
    />
  );
}
