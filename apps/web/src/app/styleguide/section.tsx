import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** One titled block of the style guide. */
export function Section({ id, title, children }: SectionProps) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-12">
      <h2 id={id} className="mb-8 font-heading text-section font-medium">
        {title}
      </h2>
      {children}
    </section>
  );
}
