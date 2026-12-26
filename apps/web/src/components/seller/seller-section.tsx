import type { SellerStatus } from "@marketplace/shared";
import { TextLink } from "@/components/auth/text-link";
import { Button } from "@/components/ui/button";
import { BECOME_SELLER, COMING_SOON, SHOP_DETAILS } from "@/lib/navigation";
import type { OwnSeller } from "@/lib/seller/data";

const STATUS_TEXTS: Record<SellerStatus, { title: string; text: string; action: string }> = {
  pending: {
    title: "Žádost čeká na schválení",
    text: "Výsledek uvidíte tady. Do té doby můžete údaje upravit.",
    action: "Upravit údaje",
  },
  rejected: {
    title: "Žádost jsme zatím neschválili",
    text: "Upravte údaje a pošlete nám ji znovu.",
    action: "Upravit a odeslat znovu",
  },
  approved: {
    title: "Jste prodejcem",
    text: "Žádost jsme schválili. Na přidávání výrobků ještě pracujeme.",
    action: "Upravit údaje",
  },
};

function SellerSummary({ seller }: { seller: OwnSeller }) {
  const postalCode = seller.addressPostalCode?.replace(/^(\d{3})/, "$1\u00a0");
  const town = [postalCode, seller.addressCity].filter(Boolean).join(" ");
  const rows = [
    ["Obchod", seller.name],
    ["Adresa na webu", seller.slug],
    ["Místo tvorby", seller.city],
    ["Co vyrábíte", seller.craft],
    ["Popis", seller.description],
    ["Motto", seller.quote],
    ["Kontaktní e-mail", seller.contactEmail],
    ["Poštovní adresa", [seller.addressStreet, town].filter(Boolean).join(", ")],
    ["IČO", seller.companyNumber],
  ] as const;
  return (
    <dl className="mt-6 divide-y divide-line border-y border-line">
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

/** Part of the account about selling: an invitation, or the state of the application. */
export function SellerSection({ seller }: { seller: OwnSeller | null }) {
  const status = seller && STATUS_TEXTS[seller.status];
  return (
    <section aria-labelledby="prodej" className="mt-10 border-t border-line pt-8">
      <h2 id="prodej" className="font-heading text-subtitle font-medium">
        {status ? status.title : "Chcete prodávat?"}
      </h2>
      <p className="mt-2 text-ink-2">
        {status ? status.text : "Pošlete nám žádost a nabídněte tu svou tvorbu."}
      </p>
      {seller?.status === "rejected" && seller.rejectionReason && (
        <div className="mt-5 rounded-card border-2 border-ink px-5 py-4">
          <p className="font-semibold">Důvod</p>
          <p className="mt-1 break-words whitespace-pre-line text-ink-2">
            {seller.rejectionReason}
          </p>
        </div>
      )}
      {seller && <SellerSummary seller={seller} />}
      <Button href={seller ? SHOP_DETAILS : BECOME_SELLER} variant="secondary" className="mt-6">
        {status ? status.action : "Stát se prodejcem"}
      </Button>
      {seller?.status === "approved" && (
        <p className="mt-5">
          <TextLink href={COMING_SOON}>Moje výrobky</TextLink>
        </p>
      )}
    </section>
  );
}
