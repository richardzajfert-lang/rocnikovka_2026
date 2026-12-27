import { formatProductCount, type CatalogSeller } from "@marketplace/shared";
import Link from "next/link";
import { Image } from "@/components/ui/image";
import { joinDetails } from "@/lib/join-details";
import { sellerPath } from "@/lib/navigation";

interface SellerCardProps {
  seller: CatalogSeller;
  tone?: number;
  /** Level of the name in the outline of the page. */
  heading?: "h2" | "h3";
}

/** White card for black blocks. */
export function SellerCard({ seller, tone = 0, heading: Heading = "h3" }: SellerCardProps) {
  return (
    <article className="group relative h-full rounded-card bg-paper p-3.5 pb-6 text-ink">
      <Image
        path={seller.workshopPath}
        alt={`Dílna ${seller.name}`}
        tone={tone}
        caption
        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 90vw"
        className="aspect-4/3 rounded-thumb"
      />
      <div className="px-2 pt-4">
        <Heading className="font-heading text-subtitle break-words">
          <Link
            href={sellerPath(seller.slug)}
            className="underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-paper card-hover:underline"
          >
            {seller.name}
          </Link>
        </Heading>
        <p className="mt-1 text-small text-muted">
          {joinDetails(seller.city, seller.craft, formatProductCount(seller.productCount))}
        </p>
        {seller.quote && <p className="mt-2 break-words text-ink-2">„{seller.quote}“</p>}
      </div>
    </article>
  );
}
