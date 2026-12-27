import { joinDetails } from "@marketplace/shared";
import type { SellerReviewRecord } from "@/lib/admin/data";
import { getDecisionLabel } from "@/lib/admin/decision-label";
import { formatDateTime } from "@/lib/format-date";

interface ReviewHistoryProps {
  /** From the newest. */
  reviews: readonly SellerReviewRecord[];
  /** First approval of the seller. */
  approvedAt: string | null;
  /** The signed-in admin. */
  adminId: string;
}

function getReviewer({ reviewer }: SellerReviewRecord, adminId: string): string {
  if (!reviewer) return "Smazaný účet";
  if (reviewer.id === adminId) return "Vy";
  return reviewer.name ?? "Jiný admin";
}

/** Earlier decisions about one seller. */
export function ReviewHistory({ reviews, approvedAt, adminId }: ReviewHistoryProps) {
  if (reviews.length === 0) return <p className="text-ink-2">Zatím tu není žádné rozhodnutí.</p>;
  return (
    <ol className="divide-y divide-line border-y border-line">
      {reviews.map((review, index) => (
        <li key={review.id} className="py-3">
          <p className="font-semibold">
            {getDecisionLabel(review, reviews[index + 1], approvedAt)}
          </p>
          <p className="text-small text-muted">
            {joinDetails(formatDateTime(review.createdAt), getReviewer(review, adminId))}
          </p>
          {review.reason && (
            <p className="mt-1 break-words whitespace-pre-line text-ink-2">{review.reason}</p>
          )}
        </li>
      ))}
    </ol>
  );
}
