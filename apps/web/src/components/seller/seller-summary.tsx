import type { Seller } from "@/lib/seller/data";
import { SellerImage } from "./seller-image";

/** Everything the seller filled in and uploaded, including the private details. */
export function SellerSummary({ seller }: { seller: Seller }) {
  const postalCode = seller.addressPostalCode?.replace(/^(\d{3})/, "$1\u00a0");
  const town = [postalCode, seller.addressCity].filter(Boolean).join(" ");
  const rows = [
    ["Obchod", seller.name],
    ["Adresa na webu", seller.slug],
    ["Místo tvorby", seller.city],
    ["Obor", seller.craft],
    ["Popis", seller.description],
    ["Motto", seller.quote],
    ["Kontaktní e-mail", seller.contactEmail],
    ["Poštovní adresa", [seller.addressStreet, town].filter(Boolean).join(", ")],
    ["IČO", seller.companyNumber],
  ] as const;
  return (
    <dl className="divide-y divide-line border-y border-line">
      {rows.map(
        ([label, value]) =>
          value && (
            <div key={label} className="py-3">
              <dt className="text-small text-muted">{label}</dt>
              <dd className="break-words whitespace-pre-line">{value}</dd>
            </div>
          ),
      )}
      {seller.logoPath && (
        <div className="py-3">
          <dt className="mb-2 text-small text-muted">Logo</dt>
          <dd>
            <SellerImage kind="logo" path={seller.logoPath} alt={`Logo ${seller.name}`} />
          </dd>
        </div>
      )}
      {seller.workshopPath && (
        <div className="py-3">
          <dt className="mb-2 text-small text-muted">Fotka dílny</dt>
          <dd>
            <SellerImage kind="workshop" path={seller.workshopPath} alt={`Dílna ${seller.name}`} />
          </dd>
        </div>
      )}
    </dl>
  );
}
