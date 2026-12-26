import { Button } from "@/components/ui/button";
import { COMING_SOON } from "@/lib/navigation";

interface BuyButtonProps {
  label: string;
  inStock: boolean;
  className?: string;
}

/** Cart is only visual for now. */
export function BuyButton({ label, inStock, className }: BuyButtonProps) {
  return inStock ? (
    <Button href={COMING_SOON} className={className}>
      {label}
    </Button>
  ) : (
    <Button disabled className={className}>
      Vyprodáno
    </Button>
  );
}
