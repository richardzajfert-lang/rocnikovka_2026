import type { CatalogSeller } from "@marketplace/shared";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { SectionHeader } from "@/components/ui/section-header";
import { COMING_SOON } from "@/lib/navigation";
import { SellerCard } from "./seller-card";

interface SellersBlockProps {
  id: string;
  sellers: readonly CatalogSeller[];
  /** Number of products by seller slug. */
  productCounts: ReadonlyMap<string, number>;
}

/** Cards on wide screens, a collapsible list on phones. */
export function SellersBlock({ id, sellers, productCounts }: SellersBlockProps) {
  const headingId = `${id}-nadpis`;
  return (
    <BlackBlock id={id} aria-labelledby={headingId} className="scroll-mt-6 max-lg:pt-8">
      <SectionHeader
        id={headingId}
        title="Poznejte tvůrce"
        link={{ label: "Všichni prodejci", href: COMING_SOON }}
      />
      <ul className="mt-9 grid grid-cols-3 gap-6 max-lg:hidden">
        {sellers.map((seller, index) => (
          <li key={seller.slug}>
            <SellerCard
              seller={seller}
              productCount={productCounts.get(seller.slug) ?? 0}
              tone={index}
            />
          </li>
        ))}
      </ul>
      <Accordion onDark className="mt-5 border-b-0 lg:hidden">
        {sellers.map((seller, index) => (
          <AccordionItem
            key={seller.slug}
            title={
              <span className="flex items-center gap-3.5 py-3.5 font-normal">
                <Image path={null} alt="" tone={index} className="size-14 shrink-0 rounded-pill" />
                <span>
                  <span className="block font-heading text-subtitle">{seller.name}</span>
                  <span className="block text-small text-on-dark-muted">
                    {seller.city} · {seller.craft}
                  </span>
                </span>
              </span>
            }
          >
            <p className="text-on-dark-muted">„{seller.quote}“</p>
            <Button
              href={COMING_SOON}
              variant="on-dark-outline"
              aria-label={`Zobrazit profil: ${seller.name}`}
              className="mt-4"
            >
              Zobrazit profil
            </Button>
          </AccordionItem>
        ))}
      </Accordion>
    </BlackBlock>
  );
}
