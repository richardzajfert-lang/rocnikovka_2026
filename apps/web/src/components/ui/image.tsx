import NextImage from "next/image";
import { cn } from "@/lib/cn";

const TONES = ["bg-photo-1", "bg-photo-2", "bg-photo-3", "bg-photo-4", "bg-photo-5"] as const;

interface ImageProps {
  /** Path in the `media` bucket; `null` renders the placeholder. */
  path: string | null;
  /** Empty for a decorative image whose meaning is in the text next to it. */
  alt: string;
  /** Shade of the placeholder, e.g. the position in a list. */
  tone?: number;
  /** Shows the alt text in the corner of the placeholder. */
  caption?: boolean;
  /** Rendered width for the browser, see `sizes` of next/image. */
  sizes?: string;
  /** For the main photo of a page: loads right away instead of when it scrolls into view. */
  preload?: boolean;
  /** Aspect ratio and radius, e.g. `aspect-4/5 rounded-card`. */
  className?: string;
}

/** Public URL of a file in the `media` storage bucket. */
function mediaUrl(path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;
}

/**
 * Catalog photo filling its box. Without a file it renders a grey placeholder of the same size.
 * The storage host is allowed in `images.remotePatterns` of next.config.ts.
 */
export function Image({
  path,
  alt,
  tone = 0,
  caption = false,
  sizes = "100vw",
  preload = false,
  className,
}: ImageProps) {
  const classes = cn("relative overflow-hidden", TONES[tone % TONES.length], className);
  if (path !== null) {
    return (
      <div className={classes}>
        <NextImage
          src={mediaUrl(path)}
          alt={alt}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <div {...(alt ? { role: "img", "aria-label": alt } : {})} className={classes}>
      {caption && (
        <span className="absolute inset-x-3 bottom-3 text-label text-photo-caption tracking-normal">
          {alt}
        </span>
      )}
    </div>
  );
}
