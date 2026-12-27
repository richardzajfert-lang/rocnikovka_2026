import { isSuspended, type SellerStatus } from "@marketplace/shared";
import { TextLink } from "@/components/auth/text-link";
import { Button } from "@/components/ui/button";
import { BECOME_SELLER, OWN_PRODUCTS, SHOP_DETAILS, sellerPath } from "@/lib/navigation";
import type { Seller } from "@/lib/seller/data";
import { SellerSummary } from "./seller-summary";

interface StatusText {
  title: string;
  text: string;
  action: string;
}

const STATUS_TEXTS: Record<SellerStatus, StatusText> = {
  pending: {
    title: "Žádost čeká na schválení",
    text: "Výsledek uvidíte tady. Do té doby můžete údaje upravit a přidat logo a fotku dílny.",
    action: "Upravit údaje a obrázky",
  },
  rejected: {
    title: "Žádost jsme zatím neschválili",
    text: "Upravte údaje a pošlete nám ji znovu.",
    action: "Upravit a odeslat znovu",
  },
  approved: {
    title: "Jste prodejcem",
    text: "Žádost jsme schválili, můžete nabízet své výrobky.",
    action: "Upravit údaje a obrázky",
  },
};

const SUSPENDED_TEXT: StatusText = {
  title: "Váš obchod jsme pozastavili",
  text: "Obchod ani výrobky teď nejsou na webu. Upravte údaje a požádejte o obnovení.",
  action: "Upravit a požádat znovu",
};

/** Part of the account about selling: an invitation, or the state of the application. */
export function SellerSection({ seller }: { seller: Seller | null }) {
  const status = seller && (isSuspended(seller) ? SUSPENDED_TEXT : STATUS_TEXTS[seller.status]);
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
      {seller && (
        <div className="mt-6">
          <SellerSummary seller={seller} />
        </div>
      )}
      <Button href={seller ? SHOP_DETAILS : BECOME_SELLER} variant="secondary" className="mt-6">
        {status ? status.action : "Stát se prodejcem"}
      </Button>
      {seller?.status === "approved" && (
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
          <TextLink href={OWN_PRODUCTS}>Moje výrobky</TextLink>
          <TextLink href={sellerPath(seller.slug)}>Můj profil na webu</TextLink>
        </p>
      )}
    </section>
  );
}
