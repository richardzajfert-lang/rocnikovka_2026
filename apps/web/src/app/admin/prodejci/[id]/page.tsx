import { isSuspended, type SellerStatus } from "@marketplace/shared";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/admin/review-form";
import { ReviewHistory } from "@/components/admin/review-history";
import { TextLink } from "@/components/auth/text-link";
import { SellerSummary } from "@/components/seller/seller-summary";
import { getSellerReviews } from "@/lib/admin/data";
import { sellerListPath, sellerReviewPath } from "@/lib/admin/seller-list";
import { requireAdmin } from "@/lib/auth/user";
import { formatDateTime } from "@/lib/format-date";
import { joinDetails } from "@/lib/join-details";
import { getSellerForReview } from "@/lib/seller/data";

// Checked here too, otherwise the title of the 404 page would tell that the page exists.
export async function generateMetadata({
  params,
}: PageProps<"/admin/prodejci/[id]">): Promise<Metadata> {
  const { id } = await params;
  await requireAdmin(sellerReviewPath(id));
  return { title: "Posouzení prodejce" };
}

const STATUS_LABELS: Record<SellerStatus, string> = {
  pending: "Čeká na schválení",
  approved: "Schválený",
  rejected: "Zamítnutý",
};

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function SellerReviewPage({ params }: PageProps<"/admin/prodejci/[id]">) {
  const { id } = await params;
  const admin = await requireAdmin(sellerReviewPath(id));
  if (!UUID.test(id)) notFound();
  const [seller, reviews] = await Promise.all([getSellerForReview(id), getSellerReviews(id)]);
  if (!seller) notFound();
  const suspended = isSuspended(seller);

  return (
    <div className="page-container py-10 lg:py-16">
      <p>
        <TextLink href={sellerListPath(seller.status)}>Zpět na seznam</TextLink>
      </p>
      <h1 className="mt-6 font-heading text-section font-medium break-words">{seller.name}</h1>
      <p className="mt-2 text-ink-2">
        {joinDetails(
          suspended ? "Pozastavený" : STATUS_LABELS[seller.status],
          `Odesláno ${formatDateTime(seller.submittedAt)}`,
        )}
      </p>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:grid-rows-[auto_1fr] lg:gap-x-16">
        <section aria-labelledby="udaje" className="min-w-0 lg:row-span-2">
          <h2 id="udaje" className="mb-5 font-heading text-subtitle font-medium">
            Údaje
          </h2>
          <SellerSummary seller={seller} />
        </section>
        <section aria-labelledby="rozhodnuti" className="min-w-0">
          <h2 id="rozhodnuti" className="mb-5 font-heading text-subtitle font-medium">
            Rozhodnutí
          </h2>
          <ReviewForm
            sellerId={seller.id}
            updatedAt={seller.updatedAt}
            status={seller.status}
            suspended={suspended}
          />
        </section>
        <section aria-labelledby="historie" className="min-w-0">
          <h2 id="historie" className="mb-5 font-heading text-subtitle font-medium">
            Historie
          </h2>
          <ReviewHistory reviews={reviews} approvedAt={seller.approvedAt} adminId={admin.id} />
        </section>
      </div>
    </div>
  );
}
