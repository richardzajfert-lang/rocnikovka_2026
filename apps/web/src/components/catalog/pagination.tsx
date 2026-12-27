import type { MouseEvent } from "react";
import { cn } from "@/lib/cn";

interface PaginationProps {
  page: number;
  pageCount: number;
  getHref: (page: number) => string;
  /** Handles a plain click in place. Without it the links just open the page. */
  onSelect?: (page: number) => void;
}

/** Real links, so a page can be opened in a new tab. */
export function Pagination({ page, pageCount, getHref, onSelect }: PaginationProps) {
  if (pageCount <= 1) return null;

  // Server Components may render this too, so there is no handler unless it is needed.
  const handleClick =
    onSelect &&
    ((event: MouseEvent, target: number) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onSelect(target);
    });

  return (
    <nav aria-label="Stránkování">
      <ul className="flex flex-wrap justify-center gap-1.5">
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            <a
              href={getHref(number)}
              aria-label={`Strana ${number}`}
              aria-current={number === page ? "page" : undefined}
              onClick={handleClick && ((event) => handleClick(event, number))}
              className={cn(
                "flex size-10.5 items-center justify-center rounded-pill border font-semibold transition-colors",
                number === page ? "border-ink bg-ink text-paper" : "border-line hovered:border-ink",
              )}
            >
              {number}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
