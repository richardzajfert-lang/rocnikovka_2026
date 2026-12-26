import type { Product } from "@marketplace/shared";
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
}

export function ProductGrid({
  products,
  sellerNames,
  favoriteSlugs,
  columns = 4,
}: ProductGridProps) {
  const { className, sizes } = COLUMNS[columns];
  return (
    <ul className={cn("grid grid-cols-2 gap-x-grid gap-y-6", className)}>
      {products.map((product, index) => (
        <li key={product.slug}>
          <ProductCard
            product={product}
            sellerName={sellerNames[product.sellerSlug] ?? ""}
            favorite={favoriteSlugs.includes(product.slug)}
            tone={index}
            sizes={sizes}
          />
        </li>
      ))}
    </ul>
  );
}
