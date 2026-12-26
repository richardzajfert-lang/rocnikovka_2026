import Link from "next/link";
import type { ComponentProps } from "react";

/** Link inside a sentence. */
export function TextLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="font-semibold underline underline-offset-4 hovered:decoration-transparent"
    />
  );
}
