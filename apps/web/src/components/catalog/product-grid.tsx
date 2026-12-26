import type { Product } from "@marketplace/shared";
import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ProductCard } from "./product-card";

const COLUMNS = {
  3: { className: "xl:grid-cols-3", sizes: "(min-width: 1280px) 24vw, 50vw" },
  4: { className: "lg:grid-cols-4", sizes: "(min-width: 1024px) 24vw, 50vw" },
} as const;

/** Data shared by all cards of a listing. Plain objects, so client components can receive it. */
export interface CardContext {
  sellerNames: Readonly<Record<string, string>>;
  favoriteSlugs: readonly string[];
}

interface ProductGridProps extends CardContext {
  products: readonly Product[];
  /** Columns on wide screens; phones always have two. */
  columns?: keyof typeof COLUMNS;
  /**
   * Products before this index are shown only below the `lg` breakpoint: phones extend one long
   * list ("Načíst další"), wide screens show a single page.
   */
  desktopStart?: number;
  /** Full-width block after the sixth product on wide screens. */
  banner?: ReactNode;
}

const BANNER_POSITION = 6;

export function ProductGrid({
  products,
  sellerNames,
  favoriteSlugs,
  columns = 4,
  desktopStart = 0,
  banner,
}: ProductGridProps) {
  const { className, sizes } = COLUMNS[columns];
  const bannerAfter = Math.min(desktopStart + BANNER_POSITION, products.length) - 1;
  return (
    <ul className={cn("grid grid-cols-2 gap-x-grid gap-y-6", className)}>
      {products.map((product, index) => (
        <Fragment key={product.slug}>
          <li className={index < desktopStart ? "lg:hidden" : undefined}>
            <ProductCard
              product={product}
              sellerName={sellerNames[product.sellerSlug] ?? ""}
              favorite={favoriteSlugs.includes(product.slug)}
              tone={index}
              sizes={sizes}
            />
          </li>
          {banner && index === bannerAfter && (
            <li className="col-span-full max-lg:hidden">{banner}</li>
          )}
        </Fragment>
      ))}
    </ul>
  );
}
