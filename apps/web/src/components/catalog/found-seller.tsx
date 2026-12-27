import { formatProductCount, type CatalogSeller } from "@marketplace/shared";
import Link from "next/link";
import { Image } from "@/components/ui/image";
import { joinDetails } from "@/lib/join-details";
import { sellerPath } from "@/lib/navigation";

/** Small card with the logo, so that sellers do not push the found products away. */
export function FoundSeller({ seller }: { seller: CatalogSeller }) {
  return (
    <Link
      href={sellerPath(seller.slug)}
      className="group flex h-full items-center gap-4 rounded-card border border-line p-4 transition-colors hovered:border-ink"
    >
      <Image
        path={seller.logoPath}
        alt=""
        tone={4}
        sizes="64px"
        className="size-16 shrink-0 rounded-pill"
      />
      <span className="min-w-0">
        <span className="block font-heading text-card-title font-medium break-words underline-offset-4 card-hover:underline">
          {seller.name}
        </span>
        <span className="block text-small break-words text-muted">
          {joinDetails(seller.city, seller.craft, formatProductCount(seller.productCount))}
        </span>
      </span>
    </Link>
  );
}
