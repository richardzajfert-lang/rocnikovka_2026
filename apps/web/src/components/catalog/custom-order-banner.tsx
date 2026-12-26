import { BlackBlock } from "@/components/ui/black-block";
import { Button } from "@/components/ui/button";
import { COMING_SOON } from "@/lib/navigation";

/** Call to action inside the product listing. */
export function CustomOrderBanner() {
  return (
    <BlackBlock
      aria-label="Zakázková výroba"
      className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5"
    >
      <div>
        <p className="font-heading text-section">Hledáte něco na míru?</p>
        <p className="mt-1 text-on-dark-muted">Oslovte tvůrce a domluvte si zakázkovou výrobu.</p>
      </div>
      <Button href={COMING_SOON} variant="on-dark">
        Napsat tvůrci
      </Button>
    </BlackBlock>
  );
}
