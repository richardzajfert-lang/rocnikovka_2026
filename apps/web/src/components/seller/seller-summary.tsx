import type { Seller } from "@/lib/seller/data";

/** Everything the seller filled in, including the private details. */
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
    </dl>
  );
}
