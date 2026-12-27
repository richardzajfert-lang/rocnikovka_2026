import Link from "next/link";
import { cn } from "@/lib/cn";

interface TabLinksProps {
  /** Accessible name of the navigation. */
  label: string;
  items: readonly { label: string; count: number; href: string; current: boolean }[];
}

/** Switches between parts of one list. Each part has its own address. */
export function TabLinks({ label, items }: TabLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-2.5">
        {items.map(({ label: text, count, href, current }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-ink px-5 text-small font-semibold whitespace-nowrap transition-colors",
                current ? "bg-ink text-paper" : "bg-paper hovered:bg-surface",
              )}
            >
              {text} <span className="font-normal">({count})</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
