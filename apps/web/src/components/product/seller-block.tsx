import { formatProductCount, getProductNoun, type CatalogSeller } from "@marketplace/shared";
import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { joinDetails } from "@/lib/join-details";
import { COMING_SOON } from "@/lib/navigation";

interface SellerBlockProps {
  seller: CatalogSeller;
}

/** Black profile of the maker across the whole page width. */
export function SellerBlock({ seller }: SellerBlockProps) {
  const { productCount } = seller;
  const stats = [
    { value: productCount, label: getProductNoun(productCount) },
    { value: seller.sellingSince, label: "prodává od" },
    { value: seller.city, label: "dílna" },
  ].filter(({ value }) => value !== null);
  return (
    <BlackBlock
      aria-labelledby="tvurce"
      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-10 lg:py-10 xl:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
    >
      <Image
        path={null}
        alt=""
        tone={4}
        sizes="120px"
        className="size-16 rounded-pill lg:col-start-1 lg:row-start-1 lg:size-30"
      />
      <div className="lg:col-start-2 lg:row-start-1">
        <p className="type-label text-on-dark-muted max-lg:hidden">Tvůrce</p>
        <h2 id="tvurce" className="font-heading text-seller">
          {seller.name}
        </h2>
        <p className="text-small text-on-dark-muted lg:hidden">
          {joinDetails(seller.city, formatProductCount(productCount))}
        </p>
        <p className="mt-1 max-w-130 text-on-dark-muted max-lg:hidden">{seller.description}</p>
      </div>
      <p className="col-span-full text-on-dark-muted lg:hidden">{seller.description}</p>
      <dl className="flex gap-9 max-lg:hidden lg:col-start-2 lg:row-start-2 xl:col-start-3 xl:row-start-1">
        {stats.map(({ value, label }) => (
          <div key={label} className="flex flex-col-reverse xl:text-center">
            <dt className="text-small whitespace-nowrap text-on-dark-muted">{label}</dt>
            <dd className="font-heading text-subtitle">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2.5 max-lg:col-span-full lg:col-start-3 lg:row-start-1 xl:col-start-4">
        <Button href={COMING_SOON} variant="on-dark">
          Zobrazit profil
        </Button>
        <Button href={COMING_SOON} variant="on-dark-outline" className="max-lg:hidden">
          Napsat tvůrci
        </Button>
      </div>
    </BlackBlock>
  );
}
