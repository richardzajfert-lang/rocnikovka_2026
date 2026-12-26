import Link from "next/link";
import { cn } from "@/lib/cn";
import type { NavLink } from "@/lib/navigation";

interface SectionHeaderProps {
  /** Id for `aria-labelledby` of the section. */
  id: string;
  title: string;
  /** Shorter title for small screens. */
  shortTitle?: string;
  /** Link on the right; hidden on small screens. */
  link?: NavLink;
  className?: string;
}

/** Section heading with an optional underlined link. Works on white and black. */
export function SectionHeader({ id, title, shortTitle, link, className }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-end justify-between gap-6", className)}>
      <h2 id={id} className="font-heading text-section font-medium">
        {shortTitle ? (
          <>
            <span className="max-lg:hidden">{title}</span>
            <span className="lg:hidden">{shortTitle}</span>
          </>
        ) : (
          title
        )}
      </h2>
      {link && (
        <Link
          href={link.href}
          className="border-b border-current pb-1 text-small whitespace-nowrap max-lg:hidden hovered:border-transparent"
        >
          {link.label}
        </Link>
      )}
    </div>
  );
}
