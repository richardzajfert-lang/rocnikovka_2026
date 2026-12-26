import type { Metadata } from "next";
import { ComponentsShowcase } from "./components-showcase";
import { Section } from "./section";

export const metadata: Metadata = { title: "Styleguide" };

// Class names are written out in full so that Tailwind can find them.
const COLORS = [
  { token: "ink", className: "bg-ink", use: "Text, černé bloky, primární tlačítko" },
  { token: "ink-2", className: "bg-ink-2", use: "Delší text" },
  { token: "muted", className: "bg-muted", use: "Popisky, pomocný text" },
  { token: "line", className: "bg-line", use: "Linky, ohraničení" },
  { token: "surface", className: "bg-surface", use: "Světlé bloky" },
  { token: "paper", className: "bg-paper", use: "Pozadí" },
  { token: "on-dark-muted", className: "bg-on-dark-muted", use: "Pomocný text na černém" },
  { token: "line-on-dark", className: "bg-line-on-dark", use: "Linky na černém" },
  { token: "disabled", className: "bg-disabled", use: "Neaktivní tlačítko" },
  { token: "disabled-ink", className: "bg-disabled-ink", use: "Text neaktivního tlačítka" },
  { token: "photo-1", className: "bg-photo-1", use: "Zástupná plocha fotky" },
  { token: "photo-2", className: "bg-photo-2", use: "Zástupná plocha fotky" },
  { token: "photo-3", className: "bg-photo-3", use: "Zástupná plocha fotky" },
  { token: "photo-4", className: "bg-photo-4", use: "Zástupná plocha fotky" },
  { token: "photo-5", className: "bg-photo-5", use: "Zástupná plocha fotky" },
  { token: "photo-caption", className: "bg-photo-caption", use: "Popisek zástupné plochy" },
];

const TYPE_SAMPLES = [
  {
    token: "text-hero",
    className: "font-heading text-hero font-medium",
    text: "Ručně vyrobeno.",
  },
  {
    token: "text-page-title",
    className: "font-heading text-page-title font-medium",
    text: "Šperky",
  },
  {
    token: "text-section",
    className: "font-heading text-section font-medium",
    text: "Příliš žluťoučký kůň úpěl ďábelské ódy",
  },
  {
    token: "text-product-title",
    className: "font-heading text-product-title font-medium",
    text: "Náhrdelník Kapka",
  },
  { token: "text-price", className: "text-price font-bold", text: "1\u00a0490\u00a0Kč" },
  { token: "text-seller", className: "font-heading text-seller", text: "Atelier Stříbro" },
  {
    token: "text-subtitle",
    className: "font-heading text-subtitle font-medium",
    text: "Přímo od tvůrců",
  },
  {
    token: "text-tile",
    className: "font-heading text-tile",
    text: "Domácí dekorace",
  },
  {
    token: "text-lead",
    className: "text-lead text-ink-2",
    text: "Každý kus má svůj příběh a svého autora.",
  },
  {
    token: "text-card-title",
    className: "font-heading text-card-title font-medium",
    text: "Mísa z ořechového dřeva",
  },
  {
    token: "text-body",
    className: "text-body text-ink-2",
    text: "Každý kus vzniká v dílně tvůrce, v malých sériích nebo jako originál.",
  },
  { token: "text-small", className: "text-small", text: "Včetně DPH · Skladem 3 ks" },
  { token: "text-caption", className: "text-caption text-muted", text: "Domů / Šperky" },
  { token: "type-label", className: "type-label text-muted", text: "Atelier Stříbro" },
  { token: "type-button", className: "type-button", text: "Přidat do košíku" },
];

const RADII = [
  { token: "checkbox", className: "rounded-checkbox", use: "Zaškrtávací pole" },
  { token: "thumb", className: "rounded-thumb", use: "Náhledy galerie" },
  { token: "textarea", className: "rounded-textarea", use: "Víceřádkový vstup" },
  { token: "card", className: "rounded-card", use: "Karty a fotky" },
  { token: "panel", className: "rounded-panel", use: "Úvod kategorie, spodní panel" },
  { token: "block", className: "rounded-block", use: "Černé bloky a patička" },
  { token: "pill", className: "rounded-pill", use: "Tlačítka, chipy, vstupy" },
];

const SPACING = [
  { token: "gutter", className: "w-gutter", use: "Boční okraj stránky" },
  { token: "grid", className: "w-grid", use: "Mezera v mřížce výrobků" },
  { token: "block-edge", className: "w-block-edge", use: "Okraj černých bloků" },
  { token: "footer-edge", className: "w-footer-edge", use: "Okraj patičky" },
  { token: "block-pad", className: "w-block-pad", use: "Vnitřní okraj černých bloků" },
  { token: "filters", className: "w-filters", use: "Šířka panelu filtrů" },
];

export default function StyleguidePage() {
  return (
    <div className="page-container py-12">
      <h1 className="font-heading text-hero font-medium">Styleguide</h1>
      <p className="mt-4 mb-12 text-ink-2">
        Přehled vzhledu ByHand. Hodnoty jsou definované v souboru globals.css.
      </p>

      <Section id="barvy" title="Barvy">
        <ul className="grid grid-cols-2 gap-grid md:grid-cols-4">
          {COLORS.map(({ token, className, use }) => (
            <li key={token}>
              <div className={`h-24 rounded-card border border-line ${className}`} />
              <p className="mt-2 font-semibold">{token}</p>
              <p className="text-small text-muted">{use}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="pismo" title="Písmo">
        <dl className="space-y-8">
          {TYPE_SAMPLES.map(({ token, className, text }) => (
            <div key={token}>
              <dt className="text-caption text-muted">{token}</dt>
              <dd className={`break-words ${className}`}>{text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="zaobleni" title="Zaoblení">
        <ul className="grid grid-cols-2 gap-grid md:grid-cols-4">
          {RADII.map(({ token, className, use }) => (
            <li key={token}>
              <div className={`h-24 bg-ink ${className}`} />
              <p className="mt-2 font-semibold">{token}</p>
              <p className="text-small text-muted">{use}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="rozmery" title="Rozměry">
        <ul className="space-y-4">
          {SPACING.map(({ token, className, use }) => (
            <li key={token}>
              <div className={`h-4 bg-ink ${className}`} />
              <p className="mt-1 text-small">
                <span className="font-semibold">{token}</span>{" "}
                <span className="text-muted">{use}</span>
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="focus" title="Viditelný focus">
        <p className="mb-6 text-ink-2">Procházejte odkazy klávesou Tab.</p>
        <div className="grid gap-grid md:grid-cols-2">
          <p className="rounded-block border border-line p-8">
            <a href="#barvy" className="underline underline-offset-4">
              Odkaz na bílém
            </a>
          </p>
          <p className="on-dark rounded-block p-8">
            <a href="#barvy" className="underline underline-offset-4">
              Odkaz na černém
            </a>
          </p>
        </div>
      </Section>

      <ComponentsShowcase />
    </div>
  );
}
