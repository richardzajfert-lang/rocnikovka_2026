import { formatProductCount, type CatalogSeller } from "@marketplace/shared";
import Link from "next/link";
import { Image } from "@/components/ui/image";
import { joinDetails } from "@/lib/join-details";
import { COMING_SOON } from "@/lib/navigation";

interface SellerCardProps {
  seller: CatalogSeller;
  tone?: number;
}

/** White card for black blocks. */
export function SellerCard({ seller, tone = 0 }: SellerCardProps) {
  return (
    <article className="group relative h-full rounded-card bg-paper p-3.5 pb-6 text-ink">
      <Image
        path={null}
        alt={`Dílna ${seller.name}`}
        tone={tone}
        caption
        sizes="28vw"
        className="aspect-4/3 rounded-thumb"
      />
      <div className="px-2 pt-4">
        <h3 className="font-heading text-subtitle">
          <Link
            href={COMING_SOON}
            className="underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-card focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-paper card-hover:underline"
          >
            {seller.name}
          </Link>
        </h3>
        <p className="mt-1 text-small text-muted">
          {joinDetails(seller.city, seller.craft, formatProductCount(seller.productCount))}
        </p>
        {seller.quote && <p className="mt-2 text-ink-2">„{seller.quote}“</p>}
      </div>
    </article>
  );
}
