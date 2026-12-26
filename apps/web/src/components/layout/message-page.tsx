import { Button } from "@/components/ui/button";

interface MessagePageProps {
  title: string;
  children: string;
}

/** Simple centered page with a message and a way back. */
export function MessagePage({ title, children }: MessagePageProps) {
  return (
    <div className="page-container flex flex-col items-center py-16 text-center lg:py-30">
      <h1 className="font-heading text-hero font-medium">{title}</h1>
      <p className="mt-5 max-w-120 text-ink-2">{children}</p>
      <Button href="/" className="mt-8">
        Zpět na úvod
      </Button>
    </div>
  );
}
