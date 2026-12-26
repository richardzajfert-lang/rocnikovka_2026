import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { COMING_SOON } from "@/lib/navigation";

const VARIANTS = {
  /** White circle on a photo. */
  photo: "size-10",
  /** Outlined circle next to a large button. */
  outline: "size-14 border-[1.5px] border-ink",
} as const;

interface FavoriteLinkProps {
  /** Product name for the accessible label. */
  title: string;
  favorite?: boolean;
  variant?: keyof typeof VARIANTS;
  className?: string;
}

/** Heart button. Favorites are only visual for now. */
export function FavoriteLink({
  title,
  favorite = false,
  variant = "photo",
  className,
}: FavoriteLinkProps) {
  return (
    <Link
      href={COMING_SOON}
      aria-label={`${favorite ? "V oblíbených" : "Přidat do oblíbených"}: ${title}`}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-pill transition-colors",
        VARIANTS[variant],
        favorite
          ? "bg-ink text-paper hovered:bg-ink-2"
          : "bg-paper text-ink hovered:bg-ink hovered:text-paper",
        className,
      )}
    >
      <Icon name="heart" size={18} filled={favorite} />
    </Link>
  );
}
