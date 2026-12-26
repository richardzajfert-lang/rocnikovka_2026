import Link from "next/link";
import type { NavLink } from "@/lib/navigation";

interface BreadcrumbsProps {
  /** Path after "Domů"; the last item is the current page. */
  items: (Pick<NavLink, "label"> & Partial<NavLink>)[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Drobečková navigace">
      <ol className="flex flex-wrap gap-x-1 text-small text-muted">
        {[{ label: "Domů", href: "/" }, ...items].map(({ label, href }, index) => (
          <li key={label} className="flex gap-x-1">
            {index > 0 && <span aria-hidden="true">/</span>}
            {href ? (
              <Link href={href} className="underline-offset-4 hovered:underline">
                {label}
              </Link>
            ) : (
              <span aria-current="page">{label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
