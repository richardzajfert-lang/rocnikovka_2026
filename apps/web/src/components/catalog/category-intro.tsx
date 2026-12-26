import { formatProductCount, type Category } from "@marketplace/shared";
import { Chip } from "@/components/ui/chip";
import { Image } from "@/components/ui/image";

interface CategoryIntroProps {
  category: Category;
  productCount: number;
  subcategory: string | null;
  onSubcategoryChange: (subcategory: string | null) => void;
}

/** Light block with the category name. Subcategories are in the filter sheet on phones. */
export function CategoryIntro({
  category,
  productCount,
  subcategory,
  onSubcategoryChange,
}: CategoryIntroProps) {
  return (
    <div className="overflow-hidden rounded-panel bg-surface lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-12 lg:py-9">
      <div className="px-5 pt-5 pb-4 lg:p-0">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-heading text-page-title font-medium">{category.name}</h1>
          <p className="text-small whitespace-nowrap text-muted lg:hidden">
            {formatProductCount(productCount)}
          </p>
        </div>
        <p className="mt-2 max-w-160 text-ink-2 lg:text-lead">{category.description}</p>
        <ul aria-label="Podkategorie" className="mt-5 flex flex-wrap gap-2.5 max-lg:hidden">
          {category.subcategories.map(({ slug, name }) => (
            <li key={slug}>
              <Chip
                selected={slug === subcategory}
                onClick={() => onSubcategoryChange(slug === subcategory ? null : slug)}
              >
                {name}
              </Chip>
            </li>
          ))}
        </ul>
      </div>
      <Image
        path={null}
        alt={`Ilustrační foto: ${category.name}`}
        tone={4}
        caption
        sizes="(min-width: 1024px) 380px, 100vw"
        className="h-28 lg:h-42.5 lg:w-95 lg:shrink-0 lg:rounded-card"
      />
    </div>
  );
}
