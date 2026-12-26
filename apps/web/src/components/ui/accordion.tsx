import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

interface AccordionProps {
  /** Use inside black blocks. */
  onDark?: boolean;
  className?: string;
  children: ReactNode;
}

/** List of collapsible items separated by lines. */
export function Accordion({ onDark = false, className, children }: AccordionProps) {
  return (
    <div
      className={cn(
        "divide-y border-y",
        onDark ? "divide-line-on-dark border-line-on-dark" : "divide-line border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface AccordionItemProps {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

/** Native <details>: keyboard control and find-in-page work without JavaScript. */
export function AccordionItem({ title, defaultOpen = false, children }: AccordionItemProps) {
  return (
    <details open={defaultOpen} className="group">
      <summary className="flex min-h-14.5 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
        {title}
        <Icon
          name="chevron-down"
          className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}
