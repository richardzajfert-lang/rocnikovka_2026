import type { ReactNode } from "react";

interface AuthPageProps {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}

/** One narrow column shared by all account forms. */
export function AuthPage({ title, lead, children }: AuthPageProps) {
  return (
    <div className="page-container py-10 lg:py-20">
      <div className="mx-auto max-w-110">
        <h1 className="font-heading text-section font-medium">{title}</h1>
        {lead && <p className="mt-3 text-ink-2">{lead}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
