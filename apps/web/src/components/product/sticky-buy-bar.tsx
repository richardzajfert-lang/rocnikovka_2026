import { formatPrice } from "@marketplace/shared";
import { BuyButton } from "./buy-button";

interface StickyBuyBarProps {
  priceCzk: number;
  inStock: boolean;
}

/** Bar at the bottom of small screens. `data-buy-bar` reserves its space, see globals.css. */
export function StickyBuyBar({ priceCzk, inStock }: StickyBuyBarProps) {
  return (
    <div
      data-buy-bar=""
      role="region"
      aria-label="Nákup"
      className="fixed inset-x-0 bottom-0 z-2 flex items-center gap-3 border-t border-line bg-paper px-gutter py-3 lg:hidden"
    >
      <p className="shrink-0">
        <span className="block text-caption text-muted">Cena</span>
        <span className="block text-lead font-bold">{formatPrice(priceCzk)}</span>
      </p>
      <BuyButton label="Do košíku" inStock={inStock} className="grow" />
    </div>
  );
}
