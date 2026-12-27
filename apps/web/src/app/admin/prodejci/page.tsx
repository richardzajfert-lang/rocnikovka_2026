import { isSuspended, type SellerStatus } from "@marketplace/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { Pagination } from "@/components/catalog/pagination";
import { TabLinks } from "@/components/ui/tab-links";
import { getSellerCounts, getSellers, type SellerListItem } from "@/lib/admin/data";
import {
  SELLERS_PER_PAGE,
  SELLER_TABS,
  parseStatus,
  sellerListPath,
  sellerReviewPath,
} from "@/lib/admin/seller-list";
import { requireAdmin } from "@/lib/auth/user";
import { formatDate } from "@/lib/format-date";
import { joinDetails } from "@/lib/join-details";
import { ADMIN_SELLERS } from "@/lib/navigation";
import { parsePage } from "@/lib/page-number";

// Checked here too, otherwise the title of the 404 page would tell that the page exists.
export async function generateMetadata(): Promise<Metadata> {
  await requireAdmin(ADMIN_SELLERS);
  return { title: "Žádosti prodejců" };
}

const EMPTY_TEXTS: Record<SellerStatus, string> = {
  pending: "Žádná žádost teď nečeká.",
  approved: "Zatím tu není žádný schválený prodejce.",
  rejected: "Žádná žádost není zamítnutá.",
};

function getNote(seller: SellerListItem): string {
  if (isSuspended(seller)) return "Pozastavený obchod";
  if (seller.status === "approved" && seller.approvedAt) {
    return `Schváleno ${formatDate(seller.approvedAt)}`;
  }
  return `Odesláno ${formatDate(seller.submittedAt)}`;
}

export default async function SellersPage({ searchParams }: PageProps<"/admin/prodejci">) {
  await requireAdmin(ADMIN_SELLERS);
  const params = await searchParams;
  const status = parseStatus(params.stav);
  const counts = await getSellerCounts();
  const pageCount = Math.ceil(counts[status] / SELLERS_PER_PAGE);
  const page = parsePage(params.strana, pageCount);
  const sellers = await getSellers(status, page);

  return (
    <div className="page-container py-10 lg:py-16">
      <h1 className="font-heading text-section font-medium">Žádosti prodejců</h1>
      <div className="mt-8">
        <TabLinks
          label="Stav žádosti"
          items={SELLER_TABS.map((tab) => ({
            label: tab.label,
            count: counts[tab.status],
            href: sellerListPath(tab.status),
            current: tab.status === status,
          }))}
        />
      </div>
      {sellers.length === 0 ? (
        <p className="mt-10 text-ink-2">{EMPTY_TEXTS[status]}</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {sellers.map((seller) => (
            <li key={seller.id}>
              <Link
                href={sellerReviewPath(seller.id)}
                className="group flex flex-col gap-x-8 gap-y-1 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="min-w-0">
                  <span className="block font-heading text-card-title font-medium break-words underline-offset-4 card-hover:underline">
                    {seller.name}
                  </span>
                  <span className="block break-words text-ink-2">
                    {joinDetails(seller.craft, seller.city)}
                  </span>
                </span>
                <span className="shrink-0 text-small text-muted">{getNote(seller)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-10">
        <Pagination
          page={page}
          pageCount={pageCount}
          getHref={(target) => sellerListPath(status, target)}
        />
      </div>
    </div>
  );
}
