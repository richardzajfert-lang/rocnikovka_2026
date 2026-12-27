import { Image } from "@/components/ui/image";
import type { SellerImageKind } from "@/lib/seller/image-kind";

interface SellerImageProps {
  kind: SellerImageKind;
  path: string | null;
  alt: string;
}

/** Logo or workshop photo cut the same way as visitors see it. */
export function SellerImage({ kind, path, alt }: SellerImageProps) {
  // The line shows the edge of an image with a white background.
  return kind === "logo" ? (
    <div className="w-fit rounded-pill border border-line">
      <Image path={path} alt={alt} tone={4} sizes="120px" className="size-30 rounded-pill" />
    </div>
  ) : (
    <div className="max-w-80 rounded-thumb border border-line">
      <Image path={path} alt={alt} sizes="320px" className="aspect-4/3 rounded-thumb" />
    </div>
  );
}
