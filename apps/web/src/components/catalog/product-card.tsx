import { formatPrice, type Product } from "@marketplace/shared";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";
import { COMING_SOON, productPath } from "@/lib/navigation";

interface ProductCardProps {
  product: Product;
  sellerName: string;
  favorite?: boolean;
  /** Shade of the photo placeholder. */
  tone?: number;
  sizes?: string;
  /** Forces the hover look in the style guide. */
  "data-hover"?: string;
}

/** The title link covers the whole card; only the heart is a separate link above it. */
export function ProductCard({
  product,
  sellerName,
  favorite = false,
  tone = 0,
  sizes,
  ...props
}: ProductCardProps) {
  const [photo, secondPhoto] = product.images;
  return (
    <article {...props} className="group relative">
      <div className="relative">
        {photo && (
          <Image
            path={photo.path}
            alt={photo.alt}
            tone={tone}
            caption
            sizes={sizes}
            className="aspect-4/5 rounded-card"
          />
        )}
        {secondPhoto && (
          <div className="absolute inset-0 opacity-0 transition-opacity card-hover:opacity-100 motion-reduce:transition-none">
            <Image
              path={secondPhoto.path}
              alt=""
              tone={tone + 1}
              sizes={sizes}
              className="h-full rounded-card"
            />
          </div>
        )}
        <div className="absolute inset-0 rounded-card border-[1.5px] border-transparent transition-colors card-hover:border-ink" />
      </div>
      <div className="px-1 pt-3">
        <p className="type-label text-muted">{sellerName}</p>
        <h3 className="mt-1 font-heading text-card-title font-medium">
          <Link
            href={productPath(product.slug)}
            className="outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ink"
          >
            {product.title}
          </Link>
        </h3>
        <p className="mt-1 font-bold">{formatPrice(product.priceCzk)}</p>
      </div>
      <Link
        href={COMING_SOON}
        aria-label={`${favorite ? "V oblíbených" : "Přidat do oblíbených"}: ${product.title}`}
        className={cn(
          "absolute top-3 right-3 flex size-10 items-center justify-center rounded-pill transition-colors",
          favorite
            ? "bg-ink text-paper hovered:bg-ink-2"
            : "bg-paper text-ink hovered:bg-ink hovered:text-paper",
        )}
      >
        <Icon name="heart" size={18} filled={favorite} />
      </Link>
    </article>
  );
}
