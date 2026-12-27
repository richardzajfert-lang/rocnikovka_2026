import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Holds metadata only. Every page calls `requireAdmin` itself: a layout is not a protection. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
