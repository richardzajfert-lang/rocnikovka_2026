import type { SellerStatus } from "@marketplace/shared";
import { ADMIN_SELLERS } from "@/lib/navigation";

export const SELLERS_PER_PAGE = 50;

/** Tabs of the list in their order; the first one is the default. */
export const SELLER_TABS: readonly { status: SellerStatus; param: string; label: string }[] = [
  { status: "pending", param: "cekajici", label: "Čekající" },
  { status: "approved", param: "schvaleni", label: "Schválení" },
  { status: "rejected", param: "zamitnuti", label: "Zamítnutí" },
];

type Param = string | string[] | undefined;

export function parseStatus(value: Param): SellerStatus {
  return SELLER_TABS.find(({ param }) => param === value)?.status ?? "pending";
}

/** Page number inside the list, whatever the address says. */
export function parsePage(value: Param, pageCount: number): number {
  const page = typeof value === "string" && /^[0-9]{1,6}$/.test(value) ? Number(value) : 1;
  return Math.max(1, Math.min(page, pageCount));
}

export function sellerListPath(status: SellerStatus, page = 1): string {
  const params = new URLSearchParams();
  const tab = SELLER_TABS.find((item) => item.status === status);
  if (tab && status !== "pending") params.set("stav", tab.param);
  if (page > 1) params.set("strana", String(page));
  return params.size > 0 ? `${ADMIN_SELLERS}?${params}` : ADMIN_SELLERS;
}

export function sellerReviewPath(id: string): string {
  return `${ADMIN_SELLERS}/${id}`;
}
