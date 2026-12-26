"use client";

import type { ProductVariant } from "@marketplace/shared";
import { useState } from "react";
import { FavoriteLink } from "@/components/catalog/favorite-link";
import { ChipRadioGroup } from "@/components/ui/chip";
import { getInitialVariant } from "@/lib/catalog/variants";
import { BuyButton } from "./buy-button";
import { StickyBuyBar } from "./sticky-buy-bar";

interface PurchaseOptionsProps {
  title: string;
  priceCzk: number;
  optionName: string | null;
  variants: readonly ProductVariant[];
}

/** Stock, choice of a variant and the buy buttons, including the bar on small screens. */
export function PurchaseOptions({ title, priceCzk, optionName, variants }: PurchaseOptionsProps) {
  const [selected, setSelected] = useState(() => getInitialVariant(variants));
  const stock = selected?.stock ?? 0;
  const inStock = stock > 0;
  const options = variants.flatMap(({ value, stock: pieces }) =>
    value === null ? [] : [{ value, soldOut: pieces === 0 }],
  );
  return (
    <>
      <p role="status" className="mt-1.5 text-small text-muted">
        Včetně DPH · {inStock ? `Skladem ${stock} ks` : "Vyprodáno"}
      </p>
      {optionName !== null && options.length > 0 && (
        <div className="mt-6">
          <ChipRadioGroup
            legend={optionName}
            name="varianta"
            options={options}
            value={selected?.value ?? undefined}
            onChange={(value) => setSelected(variants.find((variant) => variant.value === value))}
          />
        </div>
      )}
      <div className="mt-6 flex gap-3 max-lg:hidden">
        <BuyButton label="Přidat do košíku" inStock={inStock} className="min-h-14 grow" />
        <FavoriteLink title={title} variant="outline" />
      </div>
      <StickyBuyBar priceCzk={priceCzk} inStock={inStock} />
    </>
  );
}
