import type { ReactNode } from "react";
import { CustomOrderBanner } from "@/components/catalog/custom-order-banner";
import { SellerImage } from "@/components/seller/seller-image";
import { FoundSeller } from "@/components/catalog/found-seller";
import { ProductCard } from "@/components/catalog/product-card";
import { SellerCard } from "@/components/home/seller-card";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Gallery } from "@/components/product/gallery";
import { SellerBlock } from "@/components/product/seller-block";
import { SellerStory } from "@/components/product/seller-story";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckboxGroup } from "@/components/ui/checkbox-group";
import { Chip } from "@/components/ui/chip";
import { ICON_NAMES, Icon } from "@/components/ui/icon";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/ui/logo";
import { Notice } from "@/components/ui/notice";
import { Textarea } from "@/components/ui/textarea";
import { PasswordInput } from "@/components/ui/password-input";
import { Select } from "@/components/ui/select";
import { TabLinks } from "@/components/ui/tab-links";
import { SectionHeader } from "@/components/ui/section-header";
import { SAMPLE_PRODUCTS, SAMPLE_SELLER } from "@marketplace/shared/catalog-samples";
import { NEWS } from "@/lib/navigation";
import {
  ChipRadioDemo,
  ChipToggleDemo,
  FilterDemo,
  PaginationDemo,
  PriceRangeDemo,
  SortSelectDemo,
} from "./interactive-demos";
import { Section } from "./section";

/** One state of a component with its name. */
function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-caption opacity-75">{name}</p>
      {children}
    </div>
  );
}

// `data-hover` forces the hover look, see the `hovered` variant in globals.css.
const HOVER = { "data-hover": "" };

export function ComponentsShowcase() {
  const [product] = SAMPLE_PRODUCTS;
  const seller = SAMPLE_SELLER;
  return (
    <>
      <Section id="logo" title="Logo">
        <div className="grid gap-grid md:grid-cols-2">
          <div className="rounded-block border border-line p-block-pad">
            <Logo />
          </div>
          <BlackBlock aria-label="Logo na černém">
            <Logo />
          </BlackBlock>
        </div>
      </Section>

      <Section id="ikony" title="Ikony">
        <ul className="flex flex-wrap gap-6">
          {ICON_NAMES.map((name) => (
            <li key={name} className="flex w-20 flex-col items-center gap-2 text-caption">
              <Icon name={name} size={24} />
              {name}
            </li>
          ))}
          <li className="flex w-20 flex-col items-center gap-2 text-caption">
            <Icon name="heart" size={24} filled />
            heart (plné)
          </li>
        </ul>
      </Section>

      <Section id="tlacitka" title="Tlačítka">
        <div className="flex flex-wrap gap-6">
          <State name="Primární">
            <Button>Do košíku</Button>
          </State>
          <State name="Primární, hover">
            <Button {...HOVER}>Do košíku</Button>
          </State>
          <State name="Vedlejší">
            <Button variant="secondary">Zrušit filtry</Button>
          </State>
          <State name="Vedlejší, hover">
            <Button variant="secondary" {...HOVER}>
              Zrušit filtry
            </Button>
          </State>
          <State name="Neaktivní">
            <Button disabled>Vyprodáno</Button>
          </State>
        </div>
        <BlackBlock aria-label="Tlačítka na černém" className="mt-8 flex flex-wrap gap-6">
          <State name="Na černém">
            <Button variant="on-dark">Zobrazit profil</Button>
          </State>
          <State name="Na černém, hover">
            <Button variant="on-dark" {...HOVER}>
              Zobrazit profil
            </Button>
          </State>
          <State name="Na černém, obrys">
            <Button variant="on-dark-outline">Napsat tvůrci</Button>
          </State>
          <State name="Na černém, obrys, hover">
            <Button variant="on-dark-outline" {...HOVER}>
              Napsat tvůrci
            </Button>
          </State>
        </BlackBlock>
      </Section>

      <Section id="chipy" title="Chipy">
        <div className="flex flex-wrap gap-6">
          <State name="Výchozí">
            <Chip>Kůže</Chip>
          </State>
          <State name="Hover">
            <Chip {...HOVER}>Kůže</Chip>
          </State>
          <State name="Vybraný">
            <Chip selected>Stříbro</Chip>
          </State>
          <State name="Vybraný, malý">
            <Chip selected size="sm">
              Stříbro
            </Chip>
          </State>
          <State name="Neaktivní">
            <Chip disabled>Vlna</Chip>
          </State>
        </div>
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          <State name="Výběr více možností">
            <div className="flex flex-wrap gap-2.5">
              <ChipToggleDemo />
            </div>
          </State>
          <State name="Výběr jedné možnosti (poslední je vyprodaná)">
            <ChipRadioDemo />
          </State>
        </div>
      </Section>

      <Section id="formulare" title="Formulářové prvky">
        <div className="grid gap-8 md:grid-cols-2">
          <Input label="Jméno" placeholder="Jana Nováková" autoComplete="off" />
          <Input
            label="Název obchodu"
            defaultValue="Moje dílna"
            hint="Uvidí ho zákazníci."
            autoComplete="off"
          />
          <Input
            label="E-mail"
            type="email"
            defaultValue="jana@"
            error="Zadejte celou e-mailovou adresu."
            autoComplete="off"
          />
          <Input label="Město" defaultValue="Praha" disabled />
          <Input
            label="Hledat"
            hideLabel
            icon="search"
            type="search"
            placeholder="Hledat výrobky, prodejce…"
          />
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-2">
          <State name="Zaškrtávací pole">
            <div className="w-filters max-w-full">
              <Checkbox label="Stříbro" count={16} defaultChecked />
              <Checkbox label="Kůže" count={4} />
              <Checkbox label="Papír" count={0} disabled />
              <Checkbox label="Dřevo (vybrané, neaktivní)" disabled defaultChecked />
            </div>
          </State>
          <State name="Delší text">
            <Textarea label="Popis" hint="Nejvýš 2000 znaků" defaultValue="Hrnky a misky." />
          </State>
          <State name="Delší text s chybou">
            <Textarea label="Popis" error="Popište svou tvorbu" />
          </State>
          <State name="Výběr ze seznamu">
            <Select label="Kategorie" hint="Vyberte jednu">
              <optgroup label="Šperky">
                <option>Náhrdelníky</option>
                <option>Prsteny</option>
              </optgroup>
            </Select>
          </State>
          <State name="Výběr ze seznamu s chybou">
            <Select label="Kategorie" error="Vyberte kategorii">
              <option value="">Vyberte kategorii</option>
            </Select>
          </State>
          <State name="Skupina zaškrtávacích polí s chybou">
            <CheckboxGroup
              legend="Materiály"
              name="ukazka-materialy"
              options={[
                { value: "drevo", label: "Dřevo" },
                { value: "hlina", label: "Hlína" },
              ]}
              error="Vyberte alespoň jeden materiál"
            />
          </State>
          <State name="Průběh nahrávání">
            <progress
              aria-label="Ukázka průběhu"
              max={100}
              value={60}
              className="upload-progress block h-1.5 w-full"
            />
          </State>
          <State name="Logo prodejce">
            <SellerImage kind="logo" path={null} alt="Ukázka loga" />
          </State>
          <State name="Fotka dílny">
            <SellerImage kind="workshop" path={null} alt="Ukázka fotky dílny" />
          </State>
          <State name="Heslo">
            <PasswordInput label="Heslo" hint="Alespoň 10 znaků" defaultValue="tajne heslo" />
          </State>
          <State name="Souhlas s chybou">
            <Checkbox
              label={<>Souhlasím s obchodními podmínkami</>}
              error="Bez souhlasu účet nevytvoříme"
            />
          </State>
          <State name="Hlášení k celému formuláři">
            <Notice title="Příliš mnoho pokusů. Zkuste to prosím za chvíli znovu." />
          </State>
          <State name="Rozsah ceny">
            <PriceRangeDemo />
          </State>
          <State name="Řazení">
            <SortSelectDemo />
          </State>
        </div>
      </Section>

      <Section id="harmonika" title="Harmonika">
        <div className="grid items-start gap-8 md:grid-cols-2">
          <Accordion>
            <AccordionItem title="Popis" defaultOpen>
              <p className="text-ink-2">Ručně kovaný stříbrný náhrdelník ve tvaru kapky.</p>
            </AccordionItem>
            <AccordionItem title="Materiály">
              <p className="text-ink-2">Stříbro 925/1000.</p>
            </AccordionItem>
          </Accordion>
          <BlackBlock aria-label="Harmonika na černém">
            <Accordion onDark>
              <AccordionItem title="Nakupujte" defaultOpen>
                <p className="text-on-dark-muted">Šperky, dekorace, oblečení</p>
              </AccordionItem>
              <AccordionItem title="Pomoc">
                <p className="text-on-dark-muted">Doprava a platba</p>
              </AccordionItem>
            </Accordion>
          </BlackBlock>
        </div>
      </Section>

      <Section id="navigace" title="Navigace">
        <State name="Drobečková navigace">
          <Breadcrumbs
            items={[{ label: "Šperky", href: "/kategorie/sperky" }, { label: "Náhrdelník Kapka" }]}
          />
        </State>
        <div className="mt-8">
          <State name="Záložky seznamu">
            <TabLinks
              label="Ukázka záložek"
              items={[
                { label: "Čekající", count: 3, href: "#navigace", current: true },
                { label: "Schválení", count: 12, href: "#karty", current: false },
              ]}
            />
          </State>
        </div>
        <p className="mt-6 text-ink-2">
          Hlavička a patička jsou nahoře a dole na této stránce. Mobilní menu se zobrazí na užší
          obrazovce.
        </p>
      </Section>

      <Section id="karty" title="Karty">
        {product && (
          <div className="grid grid-cols-2 gap-grid md:grid-cols-4">
            <State name="Výchozí">
              <ProductCard product={product} />
            </State>
            <State name="Hover (rámeček a druhá fotka)">
              <ProductCard product={product} {...HOVER} />
            </State>
            <State name="V oblíbených">
              <ProductCard product={product} favorite />
            </State>
          </div>
        )}
        {seller && (
          <div className="mt-8 max-w-100">
            <State name="Prodejce ve výsledcích hledání">
              <FoundSeller seller={seller} />
            </State>
          </div>
        )}
        {seller && (
          <BlackBlock aria-label="Karta prodejce" className="mt-8">
            <div className="max-w-100">
              <SellerCard seller={seller} />
            </div>
          </BlackBlock>
        )}
      </Section>

      <Section id="detail" title="Detail produktu">
        {product && (
          <State name="Galerie">
            <div className="max-w-120">
              <Gallery images={product.images} />
            </div>
          </State>
        )}
        {seller && (
          <div className="mt-10">
            <State name="Profil tvůrce">
              <SellerBlock seller={seller} />
            </State>
          </div>
        )}
        {seller && (
          <div className="mt-10">
            <State name="Motto na profilu prodejce, vedle něj bývá fotka dílny">
              <SellerStory seller={seller} />
            </State>
          </div>
        )}
        <p className="mt-6 text-ink-2">
          Lepkavá lišta s cenou je na užší obrazovce dole na každém detailu produktu.
        </p>
      </Section>

      <Section id="vypis" title="Výpis výrobků">
        <FilterDemo />
        <div className="mt-10 space-y-10">
          <State name="Stránkování">
            <PaginationDemo />
          </State>
          <CustomOrderBanner />
        </div>
      </Section>

      <Section id="nadpis-sekce" title="Nadpis sekce">
        <SectionHeader
          id="nadpis-sekce-ukazka"
          title="Vybrané výrobky"
          link={{ label: "Zobrazit novinky", href: NEWS }}
        />
      </Section>

      <Section id="fotky" title="Fotky">
        <div className="grid grid-cols-2 gap-grid md:grid-cols-4">
          <State name="Karta 4:5">
            <Image
              path={null}
              alt="Keramický hrnek Ráno"
              caption
              className="aspect-4/5 rounded-card"
            />
          </State>
          <State name="Kategorie 3:4">
            <Image path={null} alt="Šperky" tone={1} caption className="aspect-3/4 rounded-card" />
          </State>
          <State name="Detail 1:1">
            <Image
              path={null}
              alt="Stříbrný náhrdelník"
              tone={2}
              caption
              className="aspect-square rounded-card"
            />
          </State>
          <State name="Avatar">
            <Image path={null} alt="Atelier Stříbro" tone={4} className="size-30 rounded-pill" />
          </State>
        </div>
      </Section>
    </>
  );
}
