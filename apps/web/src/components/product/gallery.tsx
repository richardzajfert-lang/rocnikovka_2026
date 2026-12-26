"use client";

import type { CatalogImage } from "@marketplace/shared";
import { useState, type ReactNode } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

interface GalleryProps {
  images: readonly CatalogImage[];
  /** Control placed in the corner of the main photo. */
  action?: ReactNode;
}

/** Main photo with thumbnails below it. Thumbnails scroll sideways on phones. */
export function Gallery({ images, action }: GalleryProps) {
  const [selected, setSelected] = useState(0);
  const main = images[selected];
  if (!main) return null;
  return (
    <div>
      <div className="relative">
        <Image
          path={main.path}
          alt={main.alt}
          tone={selected}
          caption
          preload={selected === 0}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-square rounded-card"
        />
        {action && <div className="absolute top-3 right-3">{action}</div>}
      </div>
      {images.length > 1 && (
        // The padding leaves room for the focus ring, which the scroll area would cut off.
        <ul
          aria-label="Fotky výrobku"
          className="-mx-1 mt-1.5 flex gap-2.5 overflow-x-auto p-1 lg:mt-2.5 lg:grid lg:grid-cols-5 lg:gap-3"
        >
          {images.map((image, index) => (
            <li key={image.path ?? image.alt} className="shrink-0">
              <button
                type="button"
                aria-label={`Zobrazit fotku ${index + 1} z ${images.length}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className="relative block w-17 cursor-pointer rounded-thumb lg:w-full"
              >
                <Image
                  path={image.path}
                  alt=""
                  tone={index}
                  sizes="130px"
                  className="aspect-square rounded-thumb"
                />
                <span
                  className={cn(
                    "absolute inset-0 rounded-thumb border-2 transition-colors",
                    index === selected ? "border-ink" : "border-transparent hovered:border-muted",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
