import type { CatalogSeller } from "@marketplace/shared";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

interface SellerStoryProps {
  seller: Pick<CatalogSeller, "name" | "quote" | "workshopPath">;
  className?: string;
}

/** Photo of the workshop and the motto. Both are optional; without them there is nothing. */
export function SellerStory({ seller, className }: SellerStoryProps) {
  const { name, quote, workshopPath } = seller;
  if (!workshopPath && !quote) return null;
  return (
    <div className={cn("grid items-center gap-6 lg:grid-cols-2 lg:gap-14", className)}>
      {workshopPath && (
        <Image
          path={workshopPath}
          alt={`Dílna ${name}`}
          sizes="(min-width: 1024px) 46vw, 92vw"
          className="aspect-4/3 rounded-card"
        />
      )}
      {quote && (
        <blockquote
          className={cn(
            "min-w-0 font-heading text-section font-medium break-words",
            !workshopPath && "lg:col-span-2",
          )}
        >
          „{quote}“
        </blockquote>
      )}
    </div>
  );
}
