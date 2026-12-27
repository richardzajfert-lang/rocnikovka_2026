import type { CatalogSeller } from "@marketplace/shared";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { SectionHeader } from "@/components/ui/section-header";
import { joinDetails } from "@/lib/join-details";
import { SELLERS, sellerPath } from "@/lib/navigation";
import { SellerCard } from "./seller-card";

interface SellersBlockProps {
  id: string;
  sellers: readonly CatalogSeller[];
}

/** Cards on wide screens, a collapsible list on phones. */
export function SellersBlock({ id, sellers }: SellersBlockProps) {
  const headingId = `${id}-nadpis`;
  return (
    <BlackBlock id={id} aria-labelledby={headingId} className="scroll-mt-6 max-lg:pt-8">
      <SectionHeader
        id={headingId}
        title="Poznejte tvůrce"
        link={{ label: "Všichni prodejci", href: SELLERS }}
      />
      <ul className="mt-9 grid grid-cols-3 gap-6 max-lg:hidden">
        {sellers.map((seller, index) => (
          <li key={seller.slug}>
            <SellerCard seller={seller} tone={index} />
          </li>
        ))}
      </ul>
      <Accordion onDark className="mt-5 border-b-0 lg:hidden">
        {sellers.map((seller, index) => (
          <AccordionItem
            key={seller.slug}
            title={
              <span className="flex items-center gap-3.5 py-3.5 font-normal">
                <Image
                  path={seller.logoPath}
                  alt=""
                  tone={index}
                  sizes="56px"
                  className="size-14 shrink-0 rounded-pill"
                />
                <span>
                  <span className="block font-heading text-subtitle">{seller.name}</span>
                  <span className="block text-small text-on-dark-muted">
                    {joinDetails(seller.city, seller.craft)}
                  </span>
                </span>
              </span>
            }
          >
            {seller.quote && <p className="text-on-dark-muted">„{seller.quote}“</p>}
            <Button
              href={sellerPath(seller.slug)}
              variant="on-dark-outline"
              aria-label={`Zobrazit profil: ${seller.name}`}
              className="mt-4"
            >
              Zobrazit profil
            </Button>
          </AccordionItem>
        ))}
      </Accordion>
      <Button href={SELLERS} variant="on-dark" className="mt-6 w-full lg:hidden">
        Všichni prodejci
      </Button>
    </BlackBlock>
  );
}
