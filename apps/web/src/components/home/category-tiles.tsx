import type { Category } from "@marketplace/shared";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { ALL_PRODUCTS, categoryPath } from "@/lib/navigation";

const PHOTO = "aspect-square rounded-thumb md:aspect-3/4 md:rounded-card";

interface CategoryTilesProps {
  categories: readonly Category[];
  /** Number of products by category slug. */
  productCounts: ReadonlyMap<string, number>;
}

export function CategoryTiles({ categories, productCounts }: CategoryTilesProps) {
  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-4 lg:grid-cols-5 lg:gap-x-5">
      {categories.map(({ slug, name }, index) => (
        <li key={slug}>
          <Link href={categoryPath(slug)} className="group block rounded-card">
            <Image
              path={null}
              alt=""
              tone={index}
              sizes="(min-width: 1024px) 18vw, 33vw"
              className={PHOTO}
            />
            <span className="mt-1.5 flex items-baseline justify-between gap-2 md:px-1 lg:mt-3">
              <span className="font-heading text-tile underline-offset-4 card-hover:underline">
                {name}
              </span>
              <span className="text-small text-muted max-lg:hidden">
                <span className="sr-only">, počet výrobků: </span>
                {productCounts.get(slug) ?? 0}
              </span>
            </span>
          </Link>
        </li>
      ))}
      <li className="lg:hidden">
        <Link
          href={ALL_PRODUCTS}
          aria-label="Vše: všechny výrobky"
          className={`flex items-center justify-center gap-1.5 border border-ink font-semibold ${PHOTO}`}
        >
          Vše
          <Icon name="arrow-right" size={16} />
        </Link>
      </li>
    </ul>
  );
}
