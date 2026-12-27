import type { SellerReviewRecord } from "./data";

type Decision = Pick<SellerReviewRecord, "decision" | "createdAt">;

/**
 * Name of a decision in the history. Rejecting an approved shop suspends it. Approvals from before
 * the history existed have no record, so the oldest one is compared with the first approval.
 */
export function getDecisionLabel(
  review: Decision,
  previous: Decision | undefined,
  approvedAt: string | null,
): string {
  if (review.decision === "approved") return "Schváleno";
  const wasApproved = previous
    ? previous.decision === "approved"
    : approvedAt !== null && new Date(approvedAt) < new Date(review.createdAt);
  return wasApproved ? "Pozastaveno" : "Zamítnuto";
}
