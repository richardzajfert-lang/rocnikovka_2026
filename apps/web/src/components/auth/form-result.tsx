"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Text that replaces a finished form. It takes the focus, because the pressed button is gone. */
export function FormResult({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} className="space-y-4 text-ink-2 outline-none">
      {children}
    </div>
  );
}
