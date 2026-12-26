import type { ReactNode } from "react";

interface NoticeProps {
  title: string;
  children?: ReactNode;
}

/** Result of a whole form, e.g. a failed sign-in. Screen readers announce it when it appears. */
export function Notice({ title, children }: NoticeProps) {
  return (
    <div role="alert" className="rounded-card border-2 border-ink px-5 py-4">
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-ink-2">{children}</div>}
    </div>
  );
}
